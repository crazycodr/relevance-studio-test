// The sort values of a hit become the position of the next page, and an unexpected shape is a defect.
import { describe, expect, it } from 'vitest';
import { ApplicationHitAdapter } from '../../src/applications/adapters/ApplicationHitAdapter.ts';
import { UnexpectedSearchAnswer } from '../../src/applications/errors/ApplicationListErrors.ts';

describe('ApplicationHitAdapter', () => {
  it('sort values of a keyword, a relevance and an ID are read as they are', () => {
    const sortValues = ApplicationHitAdapter.toSortValues(['new', 11.4, 'app_1']);

    expect(sortValues).toEqual(['new', 11.4, 'app_1']);
  });

  it.each([[[{}, 'app_1']], [['app_1']], [[null, 'app_1']]])('sort values %j are an unexpected answer', (values) => {
    const read = () => ApplicationHitAdapter.toSortValues(values);

    expect(read).toThrow(UnexpectedSearchAnswer);
  });
});
