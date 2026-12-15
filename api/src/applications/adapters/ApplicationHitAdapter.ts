import { UnexpectedSearchAnswer } from '../errors/ApplicationListErrors.ts';
import type { Application } from '../models/Application.ts';
import type { SortValue } from '../models/ApplicationListPosition.ts';

/** The fields of an application document that a row reads; the worker writes the whole document. */
export interface ApplicationRowDocument {
  id: string;
  revision: number;
  candidate_name: string;
  job_title: string;
  department: string;
  location: string;
  stage: Application['stage'];
  status: Application['status'];
  applied_at: string;
  score: number | null;
}

/** The source fields a row needs: nothing else is loaded from the index. */
export const applicationRowFields: (keyof ApplicationRowDocument)[] = [
  'id',
  'revision',
  'candidate_name',
  'job_title',
  'department',
  'location',
  'stage',
  'status',
  'applied_at',
  'score',
];

/** Adapter from an application document of the search index to the model of a row. */
export const ApplicationHitAdapter = Object.freeze({
  /** Builds the row model from a document source and its relevance, null without search text. */
  toApplication(source: unknown, relevance: number | null): Application {
    // Safe: the index holds only documents written by the indexing worker, from the same contract.
    const document = source as ApplicationRowDocument;
    return {
      id: document.id,
      revision: document.revision,
      candidateName: document.candidate_name,
      jobTitle: document.job_title,
      department: document.department,
      location: document.location,
      stage: document.stage,
      status: document.status,
      appliedAt: document.applied_at,
      score: document.score,
      relevance,
    };
  },

  /**
   * Reads the sort values of a hit: the view's sort, then the ID.
   * @throws {UnexpectedSearchAnswer} when the index answers sort values of another shape.
   */
  toSortValues(sortValues: unknown[]): SortValue[] {
    if (sortValues.length < 2 || !sortValues.every(isSortValue)) {
      throw new UnexpectedSearchAnswer('The search index answered an unexpected sort.');
    }
    return sortValues;
  },
});

function isSortValue(value: unknown): value is SortValue {
  return typeof value === 'number' || typeof value === 'string';
}
