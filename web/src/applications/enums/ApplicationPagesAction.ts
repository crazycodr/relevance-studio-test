/** What can happen to the grid's pages. */
export const ApplicationPagesAction = Object.freeze({
  pageRequested: 'pageRequested',
  pageLoaded: 'pageLoaded',
  pageFailed: 'pageFailed',
  pagesForgotten: 'pagesForgotten',
} as const);

export type ApplicationPagesAction = (typeof ApplicationPagesAction)[keyof typeof ApplicationPagesAction];
