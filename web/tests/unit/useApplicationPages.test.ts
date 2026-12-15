// @vitest-environment jsdom
// The store of the grid's pages under changing criteria: one first page per search, answers of a search the
// recruiter has left dropped, its requests aborted.
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ApplicationCriteria } from '../../src/applications/models/ApplicationCriteria.ts';
import { noApplicationCriteria } from '../../src/applications/models/ApplicationCriteria.ts';
import type { ApplicationPage } from '../../src/applications/models/ApplicationPage.ts';
import type {
  ApplicationPageRepository,
  ApplicationPageRequest,
} from '../../src/applications/repositories/ApplicationPageRepository.ts';
import { useApplicationPages } from '../../src/applications/stores/useApplicationPages.ts';

interface PendingRequest {
  request: ApplicationPageRequest;
  answer: (page: ApplicationPage) => void;
  fail: (error: Error) => void;
}

/** A repository whose answers the test gives, one request at a time. */
function aControlledRepository(): { repository: ApplicationPageRepository; requests: PendingRequest[] } {
  const requests: PendingRequest[] = [];
  return {
    requests,
    repository: {
      getPage: (request) =>
        new Promise((resolve, reject) => {
          requests.push({ request, answer: resolve, fail: reject });
        }),
    },
  };
}

function aPage(candidateName: string): ApplicationPage {
  return {
    rows: [
      {
        id: `app_${candidateName}`,
        revision: 1,
        candidateName,
        jobTitle: 'Backend developer',
        department: 'Engineering',
        location: 'Montréal',
        stage: 'screening',
        status: 'hired',
        appliedAt: '2026-12-14T09:12:00Z',
        score: 82,
        relevance: null,
      },
    ],
    nextCursor: null,
    total: { value: 1, isExact: true },
    facets: undefined,
  };
}

const hiredCriteria: ApplicationCriteria = {
  ...noApplicationCriteria,
  filters: { ...noApplicationCriteria.filters, status: 'hired' },
};

function renderStore(repository: ApplicationPageRepository) {
  return renderHook((criteria: ApplicationCriteria) => useApplicationPages({ repository, pageSize: 100, criteria }), {
    initialProps: noApplicationCriteria,
  });
}

describe('useApplicationPages', () => {
  it('opening the grid asks for the first page of its criteria once', () => {
    const { repository, requests } = aControlledRepository();

    renderStore(repository);

    expect(requests.map((pending) => pending.request.criteria)).toEqual([noApplicationCriteria]);
  });

  it('new criteria while the first page loads ask for the first page of the new criteria', async () => {
    const { repository, requests } = aControlledRepository();
    const store = renderStore(repository);

    store.rerender(hiredCriteria);

    await waitFor(() => {
      expect(requests.at(-1)?.request.criteria).toBe(hiredCriteria);
    });
  });

  it('new criteria abort the request in flight', () => {
    const { repository, requests } = aControlledRepository();
    const store = renderStore(repository);

    store.rerender(hiredCriteria);

    expect(requests[0]?.request.signal?.aborted).toBe(true);
  });

  it('an answer to criteria the recruiter has left is dropped', async () => {
    const { repository, requests } = aControlledRepository();
    const store = renderStore(repository);
    store.rerender(hiredCriteria);
    await waitFor(() => {
      expect(requests).toHaveLength(2);
    });

    await act(async () => {
      requests[1]?.answer(aPage('Liam Diallo'));
      requests[0]?.answer(aPage('Awa Diallo'));
      await Promise.resolve();
    });

    expect(store.result.current.getRow(0)?.candidateName).toBe('Liam Diallo');
  });

  it('a failure of criteria the recruiter has left shows no error', async () => {
    const { repository, requests } = aControlledRepository();
    const store = renderStore(repository);
    store.rerender(hiredCriteria);

    await act(async () => {
      requests[0]?.fail(new Error('aborted'));
      await Promise.resolve();
    });

    expect(store.result.current.state.failedPage).toBeUndefined();
  });

  it('a page that fails under the current criteria is shown as failed', async () => {
    const { repository, requests } = aControlledRepository();
    const store = renderStore(repository);

    await act(async () => {
      requests[0]?.fail(new Error('down'));
      await Promise.resolve();
    });

    expect(store.result.current.state.failedPage).toBe(0);
  });

  it('retrying a failed page under new criteria asks for the page of the new criteria', async () => {
    const { repository, requests } = aControlledRepository();
    const store = renderStore(repository);
    await act(async () => {
      requests[0]?.fail(new Error('down'));
      await Promise.resolve();
    });
    store.rerender(hiredCriteria);

    act(() => {
      store.result.current.retry();
    });

    await waitFor(() => {
      expect(requests.at(-1)?.request.criteria).toBe(hiredCriteria);
    });
  });
});
