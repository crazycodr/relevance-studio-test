import type { estypes } from '@elastic/elasticsearch';
import { anyOfFilterFields, dateRangeFilterFields, facetFields } from '../constants/applicationSearchFields.ts';
import type { FacetField, SortField } from '../constants/applicationSearchFields.ts';
import { SortDirection } from '../enums/SortDirection.ts';
import type { ApplicationCriteria, ApplicationSort } from '../models/ApplicationCriteria.ts';
import type { ApplicationSearch } from '../models/ApplicationSearch.ts';

/** The parts of a search request that depend on the view. */
export interface ApplicationSearchQuery {
  query: estypes.QueryDslQueryContainer;
  /** Filters on facet fields, applied after the facets are counted. */
  postFilter: estypes.QueryDslQueryContainer | undefined;
  sort: estypes.SortCombinations[];
  /** Counted on a new search only. */
  aggregations: Record<string, estypes.AggregationsAggregationContainer> | undefined;
  /** Whether hits carry their relevance even when the view is sorted on another field. */
  trackScores: boolean;
}

// The field each sort reads: text fields sort on their keyword copy, the name ignoring accents and case.
const sortedFields: Record<SortField, string> = {
  applied_at: 'applied_at',
  updated_at: 'updated_at',
  last_activity_at: 'last_activity_at',
  status: 'status',
  stage: 'stage',
  job_title: 'job_title.keyword',
  score: 'score',
  candidate_name: 'candidate_name.folded',
};

// More than any facet field holds values (6 statuses, 5 stages, a few departments and sources).
const facetValueLimit = 50;

/** Adapter from the criteria of a view to a search of the application index. */
export const ApplicationSearchQueryAdapter = Object.freeze({
  /** Builds the query, filters, sort and facets of one page. */
  toQuery(search: ApplicationSearch): ApplicationSearchQuery {
    const { criteria } = search;
    const facetFilters = toFacetFilters(criteria);
    const query: estypes.QueryDslQueryContainer = {
      bool: {
        filter: [{ term: { organisation_id: search.organisationId } }, ...toOtherFilters(criteria)],
        must: criteria.text === undefined ? [] : [toTextQuery(criteria.text)],
      },
    };
    const allFacetFilters = [...facetFilters.values()].flat();
    return {
      query: criteria.text === undefined ? query : favourRecentActiveApplications(query, search.relevanceOrigin),
      postFilter: allFacetFilters.length === 0 ? undefined : { bool: { filter: allFacetFilters } },
      sort: [...toSort(criteria.sort), { id: 'asc' }],
      aggregations: search.afterSortValues === undefined ? toFacetAggregations(facetFilters) : undefined,
      trackScores: criteria.text !== undefined,
    };
  },

  /** Folds a name as the index does (lower case, no accents), so a prefix matches whatever the recruiter types. */
  foldName(name: string): string {
    return name
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase();
  },
});

// Typing mistakes: one letter off from 3 letters, two from 6 (AUTO). The first letter must match, so a misspelled
// word expands to few terms even in an index of a million applications.
const typingTolerance = { fuzziness: 'AUTO', prefix_length: 1 } as const;

// BM25 with boosts (docs/brief.md: name ×5, job title ×3, tags ×2). The name matches as typed so far, and with a
// typing mistake at a lower boost, so an exact match always ranks above a near one.
function toTextQuery(text: string): estypes.QueryDslQueryContainer {
  return {
    bool: {
      should: [
        {
          multi_match: {
            query: text,
            type: 'bool_prefix',
            fields: ['candidate_name.prefix', 'candidate_name.prefix._2gram', 'candidate_name.prefix._3gram'],
            boost: 5,
          },
        },
        { match: { candidate_name: { query: text, ...typingTolerance, boost: 4 } } },
        {
          multi_match: {
            query: text,
            fields: ['job_title.french', 'job_title.english'],
            ...typingTolerance,
            boost: 3,
          },
        },
        { match: { tags: { query: text, boost: 2 } } },
      ],
      minimum_should_match: 1,
    },
  };
}

// Recent and active applications come first among equal matches, but never ahead of a clearly better match:
// the factor stays between 1 and 1.3.
function favourRecentActiveApplications(
  query: estypes.QueryDslQueryContainer,
  origin: string,
): estypes.QueryDslQueryContainer {
  return {
    function_score: {
      query,
      functions: [
        { weight: 1 },
        { gauss: { applied_at: { origin, scale: '365d', decay: 0.5 } }, weight: 0.15 },
        { filter: { terms: { status: ['new', 'active'] } }, weight: 0.15 },
      ],
      score_mode: 'sum',
      boost_mode: 'multiply',
    },
  };
}

/** Filters on facet fields, by field, so each facet can be counted without its own filter. */
function toFacetFilters(criteria: ApplicationCriteria): Map<FacetField, estypes.QueryDslQueryContainer[]> {
  const filters = new Map<FacetField, estypes.QueryDslQueryContainer[]>();
  for (const field of facetFields) {
    const values = criteria.anyOf[field];
    if (values !== undefined) {
      filters.set(field, [{ terms: { [field]: values } }]);
    }
  }
  return filters;
}

function toOtherFilters(criteria: ApplicationCriteria): estypes.QueryDslQueryContainer[] {
  const facetFieldNames: readonly string[] = facetFields;
  const filters: estypes.QueryDslQueryContainer[] = [];
  for (const field of anyOfFilterFields) {
    const values = criteria.anyOf[field];
    if (values !== undefined && !facetFieldNames.includes(field)) {
      filters.push({ terms: { [field]: values } });
    }
  }
  criteria.allTags.forEach((tag) => filters.push({ term: { tags: tag } }));
  if (criteria.candidateNamePrefix !== undefined) {
    const prefix = ApplicationSearchQueryAdapter.foldName(criteria.candidateNamePrefix);
    filters.push({ prefix: { 'candidate_name.folded': prefix } });
  }
  for (const field of dateRangeFilterFields) {
    const range = criteria.dateRanges[field];
    if (range !== undefined) {
      filters.push({ range: { [field]: { gte: range.from, lte: range.to } } });
    }
  }
  if (criteria.scoreRange !== undefined) {
    filters.push({ range: { score: { gte: criteria.scoreRange.from, lte: criteria.scoreRange.to } } });
  }
  return filters;
}

function toSort(sort: ApplicationSort): estypes.SortCombinations[] {
  if (sort.field === 'relevance') {
    return [{ _score: { order: 'desc' } }];
  }
  if (sort.field === 'score') {
    // Applications without a score come last either way. An explicit value, rather than Elasticsearch's default
    // of the largest long, keeps the sort values exact once they go through JSON into the cursor.
    const missing = sort.direction === SortDirection.descending ? -1 : 101;
    return [{ score: { order: sort.direction, missing } }];
  }
  return [{ [sortedFields[sort.field]]: sort.direction }];
}

function toFacetAggregations(
  facetFilters: Map<FacetField, estypes.QueryDslQueryContainer[]>,
): Record<string, estypes.AggregationsAggregationContainer> {
  return Object.fromEntries(
    facetFields.map((field) => {
      const otherFilters = [...facetFilters.entries()]
        .filter(([other]) => other !== field)
        .flatMap(([, filters]) => filters);
      return [
        field,
        {
          filter: { bool: { filter: otherFilters } },
          aggs: { values: { terms: { field, size: facetValueLimit } } },
        },
      ];
    }),
  );
}
