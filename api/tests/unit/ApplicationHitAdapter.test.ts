// The sort values of a hit become the position of the next page, and an unexpected shape is a defect.
import { describe, expect, it } from 'vitest';
import { ApplicationHitAdapter } from '../../src/applications/adapters/ApplicationHitAdapter.ts';
import { UnexpectedSearchAnswer } from '../../src/applications/errors/ApplicationListErrors.ts';

describe('ApplicationHitAdapter', () => {
  it('sort values of an applied date and an ID are read as they are', () => {
    const sortValues = ApplicationHitAdapter.toSortValues([1_765_000_000_000, 'app_1']);

    expect(sortValues).toEqual([1_765_000_000_000, 'app_1']);
  });

  it('sort values of another shape are an unexpected answer', () => {
    const read = () => ApplicationHitAdapter.toSortValues(['2026-12-01', 'app_1']);

    expect(read).toThrow(UnexpectedSearchAnswer);
  });
});
