import { facetFields } from '../constants/applicationSearchFields.ts';
import { UnexpectedSearchAnswer } from '../errors/ApplicationListErrors.ts';
import type { ApplicationFacets } from '../models/ApplicationPage.ts';

interface FacetBucket {
  key: string;
  doc_count: number;
}

/** Adapter from the facet aggregations the search index answers to the facets of a page. */
export const ApplicationFacetsAdapter = Object.freeze({
  /**
   * Reads the rows per value of each facet field.
   * @throws {UnexpectedSearchAnswer} when the index answers aggregations of another shape.
   */
  toFacets(aggregations: unknown): ApplicationFacets {
    const facets: Partial<ApplicationFacets> = {};
    for (const field of facetFields) {
      const buckets = readBuckets(aggregations, field);
      facets[field] = Object.fromEntries(buckets.map((bucket) => [bucket.key, bucket.doc_count]));
    }
    // Safe: the loop above sets every facet field.
    return facets as ApplicationFacets;
  },
});

/** @throws {UnexpectedSearchAnswer} when the aggregation of the field is missing or of another shape. */
function readBuckets(aggregations: unknown, field: string): FacetBucket[] {
  const buckets: unknown = readProperty(readProperty(readProperty(aggregations, field), 'values'), 'buckets');
  if (!Array.isArray(buckets) || !buckets.every(isFacetBucket)) {
    throw new UnexpectedSearchAnswer(`The search index answered unexpected facets for ${field}.`);
  }
  return buckets;
}

function readProperty(value: unknown, name: string): unknown {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }
  // Safe: any object can be read by key; the value is checked by the caller.
  return (value as Record<string, unknown>)[name];
}

function isFacetBucket(value: unknown): value is FacetBucket {
  return typeof readProperty(value, 'key') === 'string' && typeof readProperty(value, 'doc_count') === 'number';
}
