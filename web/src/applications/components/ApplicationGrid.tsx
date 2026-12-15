import { useVirtualizer } from '@tanstack/react-virtual';
import { useEffect, useRef } from 'react';
import type { ApplicationPagesStore } from '../stores/useApplicationPages.ts';
import { ApplicationGridHeader } from './ApplicationGridHeader.tsx';
import { ApplicationGridRow } from './ApplicationGridRow.tsx';
import { ApplicationRowPlaceholder } from './ApplicationRowPlaceholder.tsx';

// Fixed height: the position of any row is known without measuring it.
const rowHeightInPixels = 40;
// Visible rows plus 10, as the brief sets.
const overscanRows = 10;

/** The virtualised grid: renders only the rows on screen, and tells the store which ones they are. */
export function ApplicationGrid(props: { store: ApplicationPagesStore }) {
  const { store } = props;
  const scrollRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: store.state.reachedRowCount,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowHeightInPixels,
    overscan: overscanRows,
  });
  const virtualRows = virtualizer.getVirtualItems();
  const firstVisibleRow = virtualRows.at(0)?.index ?? 0;
  const lastVisibleRow = virtualRows.at(-1)?.index ?? 0;
  const { showRows } = store;

  useEffect(() => {
    showRows(firstVisibleRow, lastVisibleRow);
  }, [firstVisibleRow, lastVisibleRow, showRows]);

  return (
    <div
      className="grid"
      role="grid"
      aria-rowcount={(store.state.total?.value ?? store.state.reachedRowCount) + 1}
      data-reached-rows={store.state.reachedRowCount}
    >
      <ApplicationGridHeader />
      <div ref={scrollRef} className="grid-body" data-testid="grid-body">
        <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
          {virtualRows.map((virtualRow) => {
            const application = store.getRow(virtualRow.index);
            return application === undefined ? (
              <ApplicationRowPlaceholder key={virtualRow.key} rowIndex={virtualRow.index} top={virtualRow.start} />
            ) : (
              <ApplicationGridRow
                key={virtualRow.key}
                application={application}
                rowIndex={virtualRow.index}
                top={virtualRow.start}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
