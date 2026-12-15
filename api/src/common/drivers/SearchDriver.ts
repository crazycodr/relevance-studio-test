import { Client } from '@elastic/elasticsearch';
import type { estypes } from '@elastic/elasticsearch';
import { CodedError } from '../errors/CodedError.ts';

/** The search index refused or did not answer a request. */
export class SearchDriverFailure extends CodedError {
  readonly code = 'search_driver_failure';
}

export interface SearchRequest {
  index: string;
  query: estypes.QueryDslQueryContainer;
  sort: estypes.Sort;
  size: number;
  searchAfter: estypes.SortResults | undefined;
  /** How many hits to count exactly; false skips the count. */
  trackTotalHits: number | false;
  sourceFields: string[];
}

export interface SearchHit {
  id: string;
  source: unknown;
  sortValues: estypes.SortResults;
}

export interface SearchResult {
  hits: SearchHit[];
  total: { value: number; isExact: boolean } | undefined;
}

export interface SearchDriver {
  /**
   * Runs one search.
   * @throws {SearchDriverFailure} when the index refuses the search or does not answer.
   */
  search: (request: SearchRequest) => Promise<SearchResult>;
  /** Whether the index answers. */
  isAvailable: () => Promise<boolean>;
}

/** The only code of the API that talks to Elasticsearch. */
export function createElasticsearchDriver(settings: { url: string }): SearchDriver {
  const client = new Client({ node: settings.url });

  return Object.freeze({
    async search(request: SearchRequest): Promise<SearchResult> {
      try {
        const response = await client.search({
          index: request.index,
          query: request.query,
          sort: request.sort,
          size: request.size,
          search_after: request.searchAfter,
          track_total_hits: request.trackTotalHits,
          _source: request.sourceFields,
        });
        return {
          hits: response.hits.hits.map((hit) => ({
            id: hit._id ?? '',
            source: hit._source,
            sortValues: hit.sort ?? [],
          })),
          total: readTotal(response.hits.total),
        };
      } catch (cause) {
        throw new SearchDriverFailure('The search index did not answer the search.', { cause });
      }
    },

    async isAvailable(): Promise<boolean> {
      try {
        return await client.ping();
      } catch {
        // A failed ping is the answer itself: the index is not available.
        return false;
      }
    },
  });
}

function readTotal(total: number | estypes.SearchTotalHits | undefined): SearchResult['total'] {
  if (total === undefined) {
    return undefined;
  }
  if (typeof total === 'number') {
    return { value: total, isExact: true };
  }
  return { value: total.value, isExact: total.relation === 'eq' };
}
