// Search parameters become the normalised criteria of a view; anything outside the allow-list is refused.
import { describe, expect, it } from 'vitest';
import { ApplicationCriteriaAdapter } from '../../src/applications/adapters/ApplicationCriteriaAdapter.ts';
import { SortDirection } from '../../src/applications/enums/SortDirection.ts';
import {
  InvalidFilter,
  UnsupportedFilter,
  UnsupportedSort,
} from '../../src/applications/errors/ApplicationListErrors.ts';
import { aCriteria } from './ApplicationCriteriaBuilder.ts';

describe('ApplicationCriteriaAdapter', () => {
  it('no parameter is the default view, newest first', () => {
    const criteria = ApplicationCriteriaAdapter.toCriteria({});

    expect(criteria).toEqual(aCriteria());
  });

  it('a search text sorts by relevance unless a sort is given', () => {
    const criteria = ApplicationCriteriaAdapter.toCriteria({ q: '  awa diallo ' });

    expect(criteria).toEqual(aCriteria({ text: 'awa diallo', sort: { field: 'relevance' } }));
  });

  it('spaces between the words of a search text do not change the search', () => {
    const criteria = ApplicationCriteriaAdapter.toCriteria({ q: 'awa \t  diallo' });

    expect(criteria.text).toBe('awa diallo');
  });

  it('a list filter keeps each value once, in order', () => {
    const criteria = ApplicationCriteriaAdapter.toCriteria({ status: 'new, active,new' });

    expect(criteria.anyOf).toEqual({ status: ['active', 'new'] });
  });

  it.each([
    ['status', 'new'],
    ['stage', 'screening'],
    ['job_id', 'job_1'],
    ['owner_id', 'rec_1'],
    ['source', 'referral'],
    ['department', 'Engineering'],
  ])('%s filters by any of its values', (field, value) => {
    const criteria = ApplicationCriteriaAdapter.toCriteria({ [field]: value });

    expect(criteria.anyOf).toEqual({ [field]: [value] });
  });

  it('a status outside the contract is refused', () => {
    const read = () => ApplicationCriteriaAdapter.toCriteria({ status: 'archived' });

    expect(read).toThrow(InvalidFilter);
  });

  it('tags are all required', () => {
    const criteria = ApplicationCriteriaAdapter.toCriteria({ tags: 'senior,bilingual' });

    expect(criteria.allTags).toEqual(['bilingual', 'senior']);
  });

  it('a candidate name filters by its start', () => {
    const criteria = ApplicationCriteriaAdapter.toCriteria({ candidate_name: ' Chlo ' });

    expect(criteria.candidateNamePrefix).toBe('Chlo');
  });

  it('a date range is read as UTC instants', () => {
    const criteria = ApplicationCriteriaAdapter.toCriteria({ 'applied_at.from': '2026-01-01' });

    expect(criteria.dateRanges).toEqual({ applied_at: { from: '2026-01-01T00:00:00.000Z', to: undefined } });
  });

  it.each(['yesterday', '01/02/2026'])('a date of %s is refused', (value) => {
    const read = () => ApplicationCriteriaAdapter.toCriteria({ 'updated_at.to': value });

    expect(read).toThrow(InvalidFilter);
  });

  it('a score range is read as whole numbers', () => {
    const criteria = ApplicationCriteriaAdapter.toCriteria({ 'score.from': '50', 'score.to': '90' });

    expect(criteria.scoreRange).toEqual({ from: 50, to: 90 });
  });

  it.each(['-1', '101', '7.5', 'high'])('a score of %s is refused', (value) => {
    const read = () => ApplicationCriteriaAdapter.toCriteria({ 'score.from': value });

    expect(read).toThrow(InvalidFilter);
  });

  it('a range that starts after it ends is refused', () => {
    const read = () => ApplicationCriteriaAdapter.toCriteria({ 'score.from': '90', 'score.to': '50' });

    expect(read).toThrow(InvalidFilter);
  });

  it('a search text over 200 characters is refused', () => {
    const read = () => ApplicationCriteriaAdapter.toCriteria({ q: 'a'.repeat(201) });

    expect(read).toThrow(InvalidFilter);
  });

  it('a parameter outside the allow-list is refused', () => {
    const read = () => ApplicationCriteriaAdapter.toCriteria({ rejection_reason: 'salary' });

    expect(read).toThrow(UnsupportedFilter);
  });

  it('a sort with a minus is descending', () => {
    const criteria = ApplicationCriteriaAdapter.toCriteria({ sort: '-score' });

    expect(criteria.sort).toEqual({ field: 'score', direction: SortDirection.descending });
  });

  it('a sort without a minus is ascending', () => {
    const criteria = ApplicationCriteriaAdapter.toCriteria({ sort: 'candidate_name' });

    expect(criteria.sort).toEqual({ field: 'candidate_name', direction: SortDirection.ascending });
  });

  it.each(['location', '-tags', 'relevance'])('a sort on %s without search text is refused', (sort) => {
    const read = () => ApplicationCriteriaAdapter.toCriteria({ sort });

    expect(read).toThrow(UnsupportedSort);
  });

  it('empty values leave their filter out', () => {
    const criteria = ApplicationCriteriaAdapter.toCriteria({ q: ' ', status: ',', candidate_name: '' });

    expect(criteria).toEqual(aCriteria());
  });

  it('criteria written as parameters read back as the same criteria', () => {
    const criteria = aCriteria({
      text: 'développeur',
      sort: { field: 'score', direction: SortDirection.ascending },
      anyOf: { status: ['active', 'new'], department: ['Engineering'] },
      allTags: ['bilingual'],
      candidateNamePrefix: 'Awa',
      dateRanges: { applied_at: { from: '2026-01-01T00:00:00.000Z', to: '2026-06-30T00:00:00.000Z' } },
      scoreRange: { from: 0, to: 100 },
    });

    const readCriteria = ApplicationCriteriaAdapter.toCriteria(ApplicationCriteriaAdapter.toParameters(criteria));

    expect(readCriteria).toEqual(criteria);
  });
});
