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
  /** Applied to the hits after the aggregations are counted. */
  postFilter: estypes.QueryDslQueryContainer | undefined;
  sort: estypes.Sort;
  size: number;
  searchAfter: estypes.SortResults | undefined;
  /** How many hits to count exactly; false skips the count. */
  trackTotalHits: number | false;
  /** Whether hits carry their score when the sort is not by score. */
  trackScores: boolean;
  aggregations: Record<string, estypes.AggregationsAggregationContainer> | undefined;
  sourceFields: string[];
}

export interface SearchHit {
  id: string;
  source: unknown;
  /** Null when the search computed no score. */
  score: number | null;
  sortValues: estypes.SortResults;
}

export interface SearchResult {
  hits: SearchHit[];
  total: { value: number; isExact: boolean } | undefined;
  /** As the index answers them; undefined when none were asked. */
  aggregations: unknown;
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
          post_filter: request.postFilter,
          sort: request.sort,
          size: request.size,
          search_after: request.searchAfter,
          track_total_hits: request.trackTotalHits,
          track_scores: request.trackScores,
          aggregations: request.aggregations,
          _source: request.sourceFields,
        });
        return {
          hits: response.hits.hits.map((hit) => ({
            id: hit._id ?? '',
            source: hit._source,
            score: hit._score ?? null,
            sortValues: hit.sort ?? [],
          })),
          total: readTotal(response.hits.total),
          aggregations: response.aggregations,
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
