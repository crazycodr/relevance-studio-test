// The grid's pages: what a loaded, failed, retried or forgotten page, or a new search, changes.
import { describe, expect, it } from 'vitest';
import { ApplicationPagesAction } from '../../src/applications/enums/ApplicationPagesAction.ts';
import {
  applicationPagesReducer,
  initialApplicationPagesState,
} from '../../src/applications/stores/applicationPagesReducer.ts';
import type { ApplicationPage } from '../../src/applications/models/ApplicationPage.ts';
import type { ApplicationRow } from '../../src/applications/models/ApplicationRow.ts';

function aRow(id: string): ApplicationRow {
  return {
    id,
    revision: 1,
    candidateName: 'Awa Diallo',
    jobTitle: 'Backend developer',
    department: 'Engineering',
    location: 'Montréal',
    stage: 'screening',
    status: 'new',
    appliedAt: '2026-12-14T09:12:00Z',
    score: 82,
    relevance: null,
  };
}

function aPage(fields: Partial<ApplicationPage> = {}): ApplicationPage {
  return {
    rows: [aRow('app_1'), aRow('app_2')],
    nextCursor: 'cursor-1',
    total: { value: 4, isExact: true },
    facets: { stage: {}, status: { new: 4 }, department: {}, source: {} },
    ...fields,
  };
}

describe('applicationPagesReducer', () => {
  it('a loaded page opens the next one with its cursor', () => {
    const state = applicationPagesReducer(initialApplicationPagesState, {
      type: ApplicationPagesAction.pageLoaded,
      page: 0,
      pageSize: 2,
      content: aPage(),
    });

    expect(state.pageCursors).toEqual([null, 'cursor-1']);
  });

  it('the last page opens no other page', () => {
    const state = applicationPagesReducer(initialApplicationPagesState, {
      type: ApplicationPagesAction.pageLoaded,
      page: 0,
      pageSize: 2,
      content: aPage({ nextCursor: null }),
    });

    expect(state.pageCursors).toEqual([null]);
  });

  it('the grid grows by the rows of each loaded page', () => {
    const state = applicationPagesReducer(initialApplicationPagesState, {
      type: ApplicationPagesAction.pageLoaded,
      page: 0,
      pageSize: 2,
      content: aPage(),
    });

    expect(state.reachedRowCount).toBe(2);
  });

  it('a next page without a total keeps the total of the first page', () => {
    const first = applicationPagesReducer(initialApplicationPagesState, {
      type: ApplicationPagesAction.pageLoaded,
      page: 0,
      pageSize: 2,
      content: aPage(),
    });

    const second = applicationPagesReducer(first, {
      type: ApplicationPagesAction.pageLoaded,
      page: 1,
      pageSize: 2,
      content: aPage({ total: undefined, nextCursor: null }),
    });

    expect(second.total).toEqual({ value: 4, isExact: true });
  });

  it('a failed page is no longer loading and is shown as failed', () => {
    const loading = applicationPagesReducer(initialApplicationPagesState, {
      type: ApplicationPagesAction.pageRequested,
      page: 0,
    });

    const failed = applicationPagesReducer(loading, { type: ApplicationPagesAction.pageFailed, page: 0 });

    expect({ failedPage: failed.failedPage, isLoading: failed.loadingPages.has(0) }).toEqual({
      failedPage: 0,
      isLoading: false,
    });
  });

  it('asking for a page again clears the failure', () => {
    const failed = applicationPagesReducer(initialApplicationPagesState, {
      type: ApplicationPagesAction.pageFailed,
      page: 0,
    });

    const retried = applicationPagesReducer(failed, { type: ApplicationPagesAction.pageRequested, page: 0 });

    expect(retried.failedPage).toBeUndefined();
  });

  it('a forgotten page keeps its cursor, so it can be read again', () => {
    const loaded = applicationPagesReducer(initialApplicationPagesState, {
      type: ApplicationPagesAction.pageLoaded,
      page: 0,
      pageSize: 2,
      content: aPage(),
    });

    const forgotten = applicationPagesReducer(loaded, { type: ApplicationPagesAction.pagesForgotten, pages: [0] });

    expect({ isHeld: forgotten.pages.has(0), cursors: forgotten.pageCursors }).toEqual({
      isHeld: false,
      cursors: [null, 'cursor-1'],
    });
  });

  it('the first page keeps the facets of the search', () => {
    const state = applicationPagesReducer(initialApplicationPagesState, {
      type: ApplicationPagesAction.pageLoaded,
      page: 0,
      pageSize: 2,
      content: aPage(),
    });

    expect(state.facets?.status).toEqual({ new: 4 });
  });

  it('a new search forgets every page, cursor, total and facet of the previous one', () => {
    const loaded = applicationPagesReducer(initialApplicationPagesState, {
      type: ApplicationPagesAction.pageLoaded,
      page: 0,
      pageSize: 2,
      content: aPage(),
    });

    const searched = applicationPagesReducer(loaded, { type: ApplicationPagesAction.searchStarted });

    expect(searched).toEqual({ ...initialApplicationPagesState, searchCount: 1 });
  });
});
