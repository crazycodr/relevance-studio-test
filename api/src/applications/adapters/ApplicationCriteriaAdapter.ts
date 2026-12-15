import { applicationStageValues, applicationStatusValues } from '../../common/contract/openapi.generated.ts';
import { anyOfFilterFields, dateRangeFilterFields, sortFields } from '../constants/applicationSearchFields.ts';
import type { AnyOfFilterField, DateRangeFilterField, SortField } from '../constants/applicationSearchFields.ts';
import { SortDirection } from '../enums/SortDirection.ts';
import { InvalidFilter, UnsupportedFilter, UnsupportedSort } from '../errors/ApplicationListErrors.ts';
import type { ApplicationCriteria, ApplicationRange, ApplicationSort } from '../models/ApplicationCriteria.ts';

/** Search parameters of a request, one value each; lists are comma-separated. */
export type SearchParameters = Readonly<Partial<Record<string, string>>>;

const maximumTextLength = 200;

// Values a field accepts, when the contract closes the list; other fields take identifiers.
const closedValues: Partial<Record<AnyOfFilterField, readonly string[]>> = {
  status: applicationStatusValues,
  stage: applicationStageValues,
};

const searchParameterNames: ReadonlySet<string> = new Set([
  'q',
  'sort',
  ...anyOfFilterFields,
  'tags',
  'candidate_name',
  ...[...dateRangeFilterFields, 'score'].flatMap((field) => [`${field}.from`, `${field}.to`]),
]);

/**
 * Adapter between the search parameters of a request and the criteria of a view.
 * Reading then writing gives the normalised parameters, which the cursor carries so the search can be replayed.
 */
export const ApplicationCriteriaAdapter = Object.freeze({
  /**
   * Reads and normalises the criteria of a view.
   * @throws {UnsupportedFilter} when a parameter is outside the allow-list.
   * @throws {UnsupportedSort} when the sort is outside the allow-list, or relevance is asked without search text.
   * @throws {InvalidFilter} when a filter has a value its field cannot take.
   */
  toCriteria(parameters: SearchParameters): ApplicationCriteria {
    const unsupported = Object.keys(parameters).find((name) => !searchParameterNames.has(name));
    if (unsupported !== undefined) {
      throw new UnsupportedFilter(`${unsupported} is not a filter of the grid.`);
    }
    const text = readText(parameters.q);
    const anyOf: ApplicationCriteria['anyOf'] = {};
    for (const field of anyOfFilterFields) {
      const values = readList(parameters[field], closedValues[field]);
      if (values.length > 0) {
        anyOf[field] = values;
      }
    }
    const dateRanges: ApplicationCriteria['dateRanges'] = {};
    for (const field of dateRangeFilterFields) {
      const range = readRange(parameters, field, readInstant);
      if (range !== undefined) {
        dateRanges[field] = range;
      }
    }
    return {
      text,
      sort: readSort(parameters.sort, text),
      anyOf,
      allTags: readList(parameters.tags, undefined),
      candidateNamePrefix: readOptional(parameters.candidate_name),
      dateRanges,
      scoreRange: readRange(parameters, 'score', readScore),
    };
  },

  /** Writes criteria as their normalised search parameters, the sort always explicit. */
  toParameters(criteria: ApplicationCriteria): Record<string, string> {
    const parameters: Record<string, string> = { sort: writeSort(criteria.sort) };
    if (criteria.text !== undefined) {
      parameters.q = criteria.text;
    }
    for (const field of anyOfFilterFields) {
      const values = criteria.anyOf[field];
      if (values !== undefined) {
        parameters[field] = values.join(',');
      }
    }
    if (criteria.allTags.length > 0) {
      parameters.tags = criteria.allTags.join(',');
    }
    if (criteria.candidateNamePrefix !== undefined) {
      parameters.candidate_name = criteria.candidateNamePrefix;
    }
    for (const field of dateRangeFilterFields) {
      writeRange(parameters, field, criteria.dateRanges[field]);
    }
    writeRange(parameters, 'score', criteria.scoreRange);
    return parameters;
  },
});

function readOptional(value: string | undefined): string | undefined {
  const trimmed = value?.trim() ?? '';
  return trimmed === '' ? undefined : trimmed;
}

/** @throws {InvalidFilter} when the text is longer than 200 characters. */
function readText(value: string | undefined): string | undefined {
  // Spaces between words do not change a search: "Awa  Diallo" and "Awa Diallo" are one view, one future search key.
  const text = readOptional(value?.replace(/\s+/g, ' '));
  if (text !== undefined && text.length > maximumTextLength) {
    throw new InvalidFilter(`The search text must be ${maximumTextLength} characters at most.`);
  }
  return text;
}

/** @throws {InvalidFilter} when a value is not one of the accepted values. */
function readList(value: string | undefined, acceptedValues: readonly string[] | undefined): string[] {
  const values = (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '');
  const refused = values.find((item) => acceptedValues !== undefined && !acceptedValues.includes(item));
  if (refused !== undefined) {
    throw new InvalidFilter(`${refused} is not a value of this filter.`);
  }
  return [...new Set(values)].sort();
}

/** @throws {InvalidFilter} when an end cannot be read, or the range starts after it ends. */
function readRange<Value extends string | number>(
  parameters: SearchParameters,
  field: DateRangeFilterField | 'score',
  readValue: (value: string, name: string) => Value,
): ApplicationRange<Value> | undefined {
  const fromText = readOptional(parameters[`${field}.from`]);
  const toText = readOptional(parameters[`${field}.to`]);
  if (fromText === undefined && toText === undefined) {
    return undefined;
  }
  const range = {
    from: fromText === undefined ? undefined : readValue(fromText, `${field}.from`),
    to: toText === undefined ? undefined : readValue(toText, `${field}.to`),
  };
  if (range.from !== undefined && range.to !== undefined && range.from > range.to) {
    throw new InvalidFilter(`${field}.from must not be after ${field}.to.`);
  }
  return range;
}

/** @throws {InvalidFilter} when the value is not an ISO 8601 date or instant. */
function readInstant(value: string, name: string): string {
  const instant = new Date(value);
  if (!/^\d{4}-\d{2}-\d{2}/.test(value) || Number.isNaN(instant.getTime())) {
    throw new InvalidFilter(`${name} must be an ISO 8601 date.`);
  }
  return instant.toISOString();
}

/** @throws {InvalidFilter} when the value is not a whole number between 0 and 100. */
function readScore(value: string, name: string): number {
  const score = Number(value);
  if (!Number.isInteger(score) || score < 0 || score > 100) {
    throw new InvalidFilter(`${name} must be a whole number between 0 and 100.`);
  }
  return score;
}

/** @throws {UnsupportedSort} when the sort is outside the allow-list, or relevance is asked without search text. */
function readSort(value: string | undefined, text: string | undefined): ApplicationSort {
  const sort = readOptional(value);
  if (sort === undefined) {
    return text === undefined ? { field: 'applied_at', direction: SortDirection.descending } : { field: 'relevance' };
  }
  if (sort === 'relevance') {
    if (text === undefined) {
      throw new UnsupportedSort('Sorting by relevance needs a search text.');
    }
    return { field: 'relevance' };
  }
  const isDescending = sort.startsWith('-');
  const field = isDescending ? sort.slice(1) : sort;
  if (!isSortField(field)) {
    throw new UnsupportedSort(`${sort} is not a sort of the grid.`);
  }
  return { field, direction: isDescending ? SortDirection.descending : SortDirection.ascending };
}

const sortFieldNames: readonly string[] = sortFields;

function isSortField(field: string): field is SortField {
  return sortFieldNames.includes(field);
}

function writeSort(sort: ApplicationSort): string {
  if (sort.field === 'relevance') {
    return 'relevance';
  }
  return sort.direction === SortDirection.descending ? `-${sort.field}` : sort.field;
}

function writeRange(
  parameters: Record<string, string>,
  field: string,
  range: ApplicationRange<string | number> | undefined,
): void {
  if (range?.from !== undefined) {
    parameters[`${field}.from`] = String(range.from);
  }
  if (range?.to !== undefined) {
    parameters[`${field}.to`] = String(range.to);
  }
}
