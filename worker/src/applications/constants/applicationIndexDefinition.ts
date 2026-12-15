import type { IndexDefinition } from '../../common/drivers/SearchIndexDriver.ts';

// Names are searched and sorted ignoring case and accents, as recruiters type "chloe" for "Chloé".
const folded = 'folded';

/**
 * Settings and mappings of the application index, written by the indexing worker.
 * Keyword fields filter and sort. Text fields are searched: the candidate name as typed so far (search_as_you_type),
 * the job title in French and in English side by side, as the platform's recruiters work in both.
 * Strict: a field the worker does not know is refused, not guessed.
 */
export const applicationIndexDefinition: IndexDefinition = {
  settings: {
    analysis: {
      normalizer: { [folded]: { type: 'custom', filter: ['lowercase', 'asciifolding'] } },
      analyzer: { [folded]: { type: 'custom', tokenizer: 'standard', filter: ['lowercase', 'asciifolding'] } },
    },
  },
  mappings: {
    dynamic: 'strict',
    properties: {
      id: { type: 'keyword' },
      organisation_id: { type: 'keyword' },
      revision: { type: 'integer' },
      candidate_id: { type: 'keyword' },
      candidate_name: {
        type: 'text',
        analyzer: folded,
        fields: {
          prefix: { type: 'search_as_you_type', analyzer: folded },
          folded: { type: 'keyword', normalizer: folded },
        },
      },
      candidate_email: { type: 'keyword' },
      job_id: { type: 'keyword' },
      job_title: {
        type: 'text',
        analyzer: folded,
        fields: {
          french: { type: 'text', analyzer: 'french' },
          english: { type: 'text', analyzer: 'english' },
          keyword: { type: 'keyword' },
        },
      },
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
  },
};
