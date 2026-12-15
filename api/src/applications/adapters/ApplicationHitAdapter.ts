import { ApplicationSearchUnavailable } from '../errors/ApplicationListErrors.ts';
import type { Application } from '../models/Application.ts';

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
  /** Builds the row model from a document source. */
  toApplication(source: unknown): Application {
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
    };
  },

  /**
   * Reads the sort values of a hit: its applied date in epoch milliseconds, then its ID.
   * @throws {ApplicationSearchUnavailable} when the index answers sort values of another shape.
   */
  toSortValues(sortValues: unknown[]): [number, string] {
    const [appliedAt, id] = sortValues;
    if (typeof appliedAt !== 'number' || typeof id !== 'string') {
      throw new ApplicationSearchUnavailable('The search index answered an unexpected sort.');
    }
    return [appliedAt, id];
  },
});
