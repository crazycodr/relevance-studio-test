/** Where the next page of a view starts: the sort values of the last row served (applied date, then ID). */
export interface ApplicationListPosition {
  organisationId: string;
  sortValues: [number, string];
}
