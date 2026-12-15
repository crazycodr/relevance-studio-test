/** The direction of a sort. */
export const SortDirection = Object.freeze({
  ascending: 'asc',
  descending: 'desc',
} as const);

export type SortDirection = (typeof SortDirection)[keyof typeof SortDirection];
