import { ApplicationPagesAction } from '../enums/ApplicationPagesAction.ts';
import type { ApplicationFacets, ApplicationPage } from '../models/ApplicationPage.ts';
import type { ApplicationRow } from '../models/ApplicationRow.ts';

/** What the grid knows of the list: a window of pages, and the cursor to read each page again. */
export interface ApplicationPagesState {
  pages: ReadonlyMap<number, ApplicationRow[]>;
  loadingPages: ReadonlySet<number>;
  /** Cursor to read page i; null for the first page. Kept for forgotten pages too: a cursor is a few bytes. */
  pageCursors: readonly (string | null)[];
  /** Rows reached so far: the grid grows as pages answer, it never sizes itself on the total. */
  reachedRowCount: number;
  total: { value: number; isExact: boolean } | undefined;
  facets: ApplicationFacets | undefined;
  failedPage: number | undefined;
  /** Raised by each new search, so the grid asks for its first page even when nothing was loaded before. */
  searchCount: number;
}

export type ApplicationPagesEvent =
  | { type: typeof ApplicationPagesAction.searchStarted }
  | { type: typeof ApplicationPagesAction.pageRequested; page: number }
  | { type: typeof ApplicationPagesAction.pageLoaded; page: number; pageSize: number; content: ApplicationPage }
  | { type: typeof ApplicationPagesAction.pageFailed; page: number }
  | { type: typeof ApplicationPagesAction.pagesForgotten; pages: number[] };

export const initialApplicationPagesState: ApplicationPagesState = {
  pages: new Map(),
  loadingPages: new Set(),
  pageCursors: [null],
  reachedRowCount: 0,
  total: undefined,
  facets: undefined,
  failedPage: undefined,
  searchCount: 0,
};

/** State transitions of the grid's pages; pure, so every path is tested without a browser. */
export function applicationPagesReducer(
  state: ApplicationPagesState,
  event: ApplicationPagesEvent,
): ApplicationPagesState {
  switch (event.type) {
    // New criteria: nothing of the previous search is kept, not even its cursors, which carry the old criteria.
    case ApplicationPagesAction.searchStarted:
      return { ...initialApplicationPagesState, searchCount: state.searchCount + 1 };
    case ApplicationPagesAction.pageRequested:
      return { ...state, loadingPages: new Set(state.loadingPages).add(event.page), failedPage: undefined };
    case ApplicationPagesAction.pageLoaded:
      return applyLoadedPage(state, event);
    case ApplicationPagesAction.pageFailed: {
      const loadingPages = new Set(state.loadingPages);
      loadingPages.delete(event.page);
      return { ...state, loadingPages, failedPage: event.page };
    }
    case ApplicationPagesAction.pagesForgotten: {
      const pages = new Map(state.pages);
      event.pages.forEach((page) => pages.delete(page));
      return { ...state, pages };
    }
  }
}

function applyLoadedPage(
  state: ApplicationPagesState,
  event: Extract<ApplicationPagesEvent, { type: 'pageLoaded' }>,
): ApplicationPagesState {
  const pages = new Map(state.pages).set(event.page, event.content.rows);
  const loadingPages = new Set(state.loadingPages);
  loadingPages.delete(event.page);
  const pageCursors = [...state.pageCursors];
  if (event.content.nextCursor !== null) {
    pageCursors[event.page + 1] = event.content.nextCursor;
  }
  return {
    ...state,
    pages,
    loadingPages,
    pageCursors,
    reachedRowCount: Math.max(state.reachedRowCount, event.page * event.pageSize + event.content.rows.length),
    total: event.content.total ?? state.total,
    facets: event.content.facets ?? state.facets,
  };
}
