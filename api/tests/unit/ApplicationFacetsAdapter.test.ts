// The facet aggregations of the index become the rows per value of each facet field.
import { describe, expect, it } from 'vitest';
import { ApplicationFacetsAdapter } from '../../src/applications/adapters/ApplicationFacetsAdapter.ts';
import { UnexpectedSearchAnswer } from '../../src/applications/errors/ApplicationListErrors.ts';

function anAggregation(buckets: unknown[]) {
  return { doc_count: 0, values: { buckets } };
}

describe('ApplicationFacetsAdapter', () => {
  it('each facet field gives its rows per value', () => {
    const aggregations = {
      stage: anAggregation([{ key: 'offer', doc_count: 3 }]),
      status: anAggregation([
        { key: 'new', doc_count: 5 },
        { key: 'hired', doc_count: 1 },
      ]),
      department: anAggregation([]),
      source: anAggregation([{ key: 'referral', doc_count: 2 }]),
    };

    const facets = ApplicationFacetsAdapter.toFacets(aggregations);

    expect(facets).toEqual({
      stage: { offer: 3 },
      status: { new: 5, hired: 1 },
      department: {},
      source: { referral: 2 },
    });
  });

  it('a missing facet is an unexpected answer', () => {
    const read = () => ApplicationFacetsAdapter.toFacets({ stage: anAggregation([]) });

    expect(read).toThrow(UnexpectedSearchAnswer);
  });

  it('a bucket of another shape is an unexpected answer', () => {
    const read = () => ApplicationFacetsAdapter.toFacets({ stage: anAggregation([{ key: 1 }]) });

    expect(read).toThrow(UnexpectedSearchAnswer);
  });
});
