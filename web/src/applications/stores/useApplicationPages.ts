import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { ApplicationPageRepository } from '../repositories/ApplicationPageRepository.ts';
import { PageWindowService } from '../services/PageWindowService.ts';
import type { ApplicationRow } from '../models/ApplicationRow.ts';
import { ApplicationPagesAction } from '../enums/ApplicationPagesAction.ts';
import { applicationPagesReducer, initialApplicationPagesState } from './applicationPagesReducer.ts';
import type { ApplicationPagesState } from './applicationPagesReducer.ts';

// At most 5 pages in memory: about 500 rows, whatever the size of the organisation.
const maximumHeldPages = 5;

export interface ApplicationPagesStore {
  state: ApplicationPagesState;
  /** The row at an index, or undefined while its page is not held. */
  getRow: (rowIndex: number) => ApplicationRow | undefined;
  /** Tells the store which rows are on screen, so it loads what they need and forgets what is far. */
  showRows: (firstVisibleRow: number, lastVisibleRow: number) => void;
  /** Asks again for the page that failed. */
  retry: () => void;
}

/** Store of the grid's pages: loads pages for the rows on screen, by cursor, and keeps a bounded window of them. */
export function useApplicationPages(dependencies: {
  repository: ApplicationPageRepository;
  pageSize: number;
}): ApplicationPagesStore {
  const { repository, pageSize } = dependencies;
  const [state, dispatch] = useReducer(applicationPagesReducer, initialApplicationPagesState);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  const visibleRowsRef = useRef({ first: 0, last: 0 });
  // Pages asked for and not answered yet, known at once: the reducer's state reaches the effects one render later,
  // and a page must never be asked for twice (one request when the grid opens).
  const requestedPagesRef = useRef(new Set<number>());
  const heldPagesRef = useRef(new Set<number>());

  const loadPage = useCallback(
    async (page: number) => {
      const cursor = stateRef.current.pageCursors[page];
      if (cursor === undefined || requestedPagesRef.current.has(page)) {
        return;
      }
      requestedPagesRef.current.add(page);
      dispatch({ type: ApplicationPagesAction.pageRequested, page });
      try {
        const content = await repository.getPage({ cursor });
        heldPagesRef.current.add(page);
        dispatch({ type: ApplicationPagesAction.pageLoaded, page, pageSize, content });
      } catch (cause) {
        // Shown to the recruiter, who can retry; the cause stays in the console for diagnosis.
        console.error(cause);
        dispatch({ type: ApplicationPagesAction.pageFailed, page });
      } finally {
        requestedPagesRef.current.delete(page);
      }
    },
    [repository, pageSize],
  );

  const syncWindow = useCallback(() => {
    const current = stateRef.current;
    if (current.failedPage !== undefined) {
      return;
    }
    const { first, last } = visibleRowsRef.current;
    const heldPages = new Set([...heldPagesRef.current, ...requestedPagesRef.current]);
    const toLoad = PageWindowService.getPagesToLoad({
      firstVisibleRow: first,
      lastVisibleRow: last,
      pageSize,
      reachablePageCount: current.pageCursors.length,
      heldPages,
    });
    toLoad.forEach((page) => void loadPage(page));
    const toForget = PageWindowService.getPagesToForget({
      heldPages: [...heldPagesRef.current],
      visiblePage: Math.floor(first / pageSize),
      maximumPages: maximumHeldPages,
    });
    if (toForget.length > 0) {
      toForget.forEach((page) => heldPagesRef.current.delete(page));
      dispatch({ type: ApplicationPagesAction.pagesForgotten, pages: toForget });
    }
  }, [loadPage, pageSize]);

  // Each answered page may open the next one (its cursor), so the window is checked again after every change.
  useEffect(() => {
    syncWindow();
  }, [state.pageCursors, state.pages, state.failedPage, syncWindow]);

  const showRows = useCallback(
    (firstVisibleRow: number, lastVisibleRow: number) => {
      visibleRowsRef.current = { first: firstVisibleRow, last: lastVisibleRow };
      syncWindow();
    },
    [syncWindow],
  );

  const retry = useCallback(() => {
    const failedPage = stateRef.current.failedPage;
    if (failedPage !== undefined) {
      void loadPage(failedPage);
    }
  }, [loadPage]);

  const getRow = useCallback(
    (rowIndex: number) => state.pages.get(Math.floor(rowIndex / pageSize))?.[rowIndex % pageSize],
    [state.pages, pageSize],
  );

  return { state, getRow, showRows, retry };
}
