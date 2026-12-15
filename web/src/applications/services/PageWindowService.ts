export interface PageWindowRequest {
  firstVisibleRow: number;
  lastVisibleRow: number;
  pageSize: number;
  /** Pages whose cursor is known, so they can be read: 1 before the first page answers. */
  reachablePageCount: number;
  heldPages: ReadonlySet<number>;
}

/**
 * Which pages the grid needs, and which it may forget, for the rows on screen.
 * The grid holds a window of pages, never the whole list (docs/brief.md: "What we load, when").
 */
export const PageWindowService = Object.freeze({
  /** Pages covering the visible rows, plus the next one, that are neither held nor loading, in reading order. */
  getPagesToLoad(request: PageWindowRequest): number[] {
    const firstPage = Math.floor(request.firstVisibleRow / request.pageSize);
    // One page ahead: the next page is asked for while the recruiter is still one page from the end.
    const lastPage = Math.min(
      Math.floor(request.lastVisibleRow / request.pageSize) + 1,
      request.reachablePageCount - 1,
    );
    const pages: number[] = [];
    for (let page = firstPage; page <= lastPage; page += 1) {
      if (!request.heldPages.has(page)) {
        pages.push(page);
      }
    }
    return pages;
  },

  /** Held pages beyond the maximum, farthest from the visible page first. */
  getPagesToForget(request: { heldPages: readonly number[]; visiblePage: number; maximumPages: number }): number[] {
    const byDistance = [...request.heldPages].sort(
      (left, right) => Math.abs(right - request.visiblePage) - Math.abs(left - request.visiblePage),
    );
    return byDistance.slice(0, Math.max(0, byDistance.length - request.maximumPages));
  },
});
