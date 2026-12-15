import type { estypes } from '@elastic/elasticsearch';

// Keyword fields filter and sort; text fields carry a keyword copy to sort by them. Analysers for search come with
// filters and full-text search (merge request 2). Strict: a field the worker does not know is refused, not guessed.
const textWithKeyword: estypes.MappingProperty = { type: 'text', fields: { keyword: { type: 'keyword' } } };

/** Mappings of the application index, written by the indexing worker. */
export const applicationIndexMappings: estypes.MappingTypeMapping = {
  dynamic: 'strict',
  properties: {
    id: { type: 'keyword' },
    organisation_id: { type: 'keyword' },
    revision: { type: 'integer' },
    candidate_id: { type: 'keyword' },
    candidate_name: textWithKeyword,
    candidate_email: { type: 'keyword' },
    job_id: { type: 'keyword' },
    job_title: textWithKeyword,
    department: { type: 'keyword' },
    location: { type: 'keyword' },
    stage: { type: 'keyword' },
    status: { type: 'keyword' },
    rejection_reason: { type: 'keyword' },
    owner_id: { type: 'keyword' },
    source: { type: 'keyword' },
    tags: { type: 'keyword' },
    score: { type: 'integer' },
    applied_at: { type: 'date' },
    last_activity_at: { type: 'date' },
    updated_at: { type: 'date' },
  },
};
