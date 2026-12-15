// The grid loads the pages of the rows on screen plus the next one, and forgets pages far from the screen.
import { describe, expect, it } from 'vitest';
import { PageWindowService } from '../../src/applications/services/PageWindowService.ts';

describe('PageWindowService', () => {
  it('the first page is asked for when nothing is held yet', () => {
    const pages = PageWindowService.getPagesToLoad({
      firstVisibleRow: 0,
      lastVisibleRow: 0,
      pageSize: 100,
      reachablePageCount: 1,
      heldPages: new Set(),
    });

    expect(pages).toEqual([0]);
  });

  it('the next page is asked for while the screen is still one page from the end', () => {
    const pages = PageWindowService.getPagesToLoad({
      firstVisibleRow: 20,
      lastVisibleRow: 40,
      pageSize: 100,
      reachablePageCount: 2,
      heldPages: new Set([0]),
    });

    expect(pages).toEqual([1]);
  });

  it('a page whose cursor is not known yet is not asked for', () => {
    const pages = PageWindowService.getPagesToLoad({
      firstVisibleRow: 20,
      lastVisibleRow: 40,
      pageSize: 100,
      reachablePageCount: 1,
      heldPages: new Set([0]),
    });

    expect(pages).toEqual([]);
  });

  it('a forgotten page on screen again is asked for again', () => {
    const pages = PageWindowService.getPagesToLoad({
      firstVisibleRow: 210,
      lastVisibleRow: 230,
      pageSize: 100,
      reachablePageCount: 9,
      heldPages: new Set([3, 4, 5, 6, 7]),
    });

    expect(pages).toEqual([2]);
  });

  it('pages beyond five are forgotten, farthest from the screen first', () => {
    const pages = PageWindowService.getPagesToForget({
      heldPages: [0, 1, 2, 3, 4, 5, 6],
      visiblePage: 6,
      maximumPages: 5,
    });

    expect(pages).toEqual([0, 1]);
  });

  it('nothing is forgotten within five pages', () => {
    const pages = PageWindowService.getPagesToForget({ heldPages: [0, 1, 2], visiblePage: 1, maximumPages: 5 });

    expect(pages).toEqual([]);
  });
});
