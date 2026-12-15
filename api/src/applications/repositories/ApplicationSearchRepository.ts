import type { SearchDriver } from '../../common/drivers/SearchDriver.ts';
import { ApplicationFacetsAdapter } from '../adapters/ApplicationFacetsAdapter.ts';
import { ApplicationHitAdapter, applicationRowFields } from '../adapters/ApplicationHitAdapter.ts';
import { ApplicationSearchQueryAdapter } from '../adapters/ApplicationSearchQueryAdapter.ts';
import { ApplicationSearchUnavailable } from '../errors/ApplicationListErrors.ts';
import type { ApplicationPage } from '../models/ApplicationPage.ts';
import type { ApplicationSearch } from '../models/ApplicationSearch.ts';

// Exact up to 10,000, a lower bound beyond: counting every match costs as much as the search itself.
const exactTotalUpTo = 10_000;

export interface ApplicationSearchRepository {
  /**
   * Reads one page of a view of an organisation's applications from the search index, never from the database.
   * @throws {ApplicationSearchUnavailable} when the search index does not answer.
   * @throws {UnexpectedSearchAnswer} when the index answers sort values or facets of another shape.
   */
  getPage: (search: ApplicationSearch) => Promise<ApplicationPage>;
}

/** Reads pages of applications from the search index, by `search_after` on a total order. */
export function createApplicationSearchRepository(dependencies: {
  searchDriver: SearchDriver;
  indexName: string;
}): ApplicationSearchRepository {
  return Object.freeze({
    async getPage(search: ApplicationSearch): Promise<ApplicationPage> {
      const result = await runSearch(dependencies, search);
      // One extra row says whether a next page exists, without counting.
      const applicationHits = result.hits.slice(0, search.limit);
      const lastHit = applicationHits.at(-1);
      const hasNextPage = result.hits.length > search.limit && lastHit !== undefined;
      const hasText = search.criteria.text !== undefined;
      return {
        applications: applicationHits.map((hit) =>
          ApplicationHitAdapter.toApplication(hit.source, hasText ? hit.score : null),
        ),
        nextPosition: hasNextPage
          ? {
              organisationId: search.organisationId,
              criteria: search.criteria,
              relevanceOrigin: search.relevanceOrigin,
              sortValues: ApplicationHitAdapter.toSortValues(lastHit.sortValues),
            }
          : undefined,
        total: result.total,
        facets: result.aggregations === undefined ? undefined : ApplicationFacetsAdapter.toFacets(result.aggregations),
      };
    },
  });
}

/** @throws {ApplicationSearchUnavailable} when the search index does not answer. */
async function runSearch(
  dependencies: { searchDriver: SearchDriver; indexName: string },
  search: ApplicationSearch,
): ReturnType<SearchDriver['search']> {
  const isNewSearch = search.afterSortValues === undefined;
  try {
    return await dependencies.searchDriver.search({
      index: dependencies.indexName,
      ...ApplicationSearchQueryAdapter.toQuery(search),
      size: search.limit + 1,
      searchAfter: search.afterSortValues,
      trackTotalHits: isNewSearch ? exactTotalUpTo : false,
      sourceFields: applicationRowFields,
    });
  } catch (cause) {
    throw new ApplicationSearchUnavailable('The applications cannot be listed right now.', { cause });
  }
}
