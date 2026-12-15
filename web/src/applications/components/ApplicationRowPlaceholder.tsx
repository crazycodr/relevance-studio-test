/** Holds the place of a row whose page is loading, so the grid keeps its height and scroll position. */
export function ApplicationRowPlaceholder(props: { rowIndex: number; top: number }) {
  return (
    <div
      className="grid-row placeholder"
      role="row"
      aria-rowindex={props.rowIndex + 2}
      aria-busy="true"
      style={{ transform: `translateY(${props.top}px)` }}
    />
  );
}
