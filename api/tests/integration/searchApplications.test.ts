// Filters, sorts and full-text search with relevance, on a fixed set of applications in the real search index of the
// pipeline: the order of a search is checked on data chosen for it, not on generated data.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApplicationIndexRepository, createElasticsearchIndexDriver } from '@relevance-studio/worker/indexing';
import type { ApplicationDocument } from '@relevance-studio/worker/indexing';
import { createApplicationSearchRepository } from '../../src/applications/repositories/ApplicationSearchRepository.ts';
import { createElasticsearchDriver } from '../../src/common/drivers/SearchDriver.ts';
import { createHttpServer } from '../../src/common/http/createHttpServer.ts';

const searchUrl = process.env.SEARCH_URL ?? 'http://search:9200';
// An index of its own: neither the end-to-end data nor the other integration tests touch it.
const indexName = 'applications_search_integration';
const searchDriver = createElasticsearchDriver({ url: searchUrl });
const server = createHttpServer({
  searchDriver,
  applicationSearchRepository: createApplicationSearchRepository({ searchDriver, indexName }),
  isLogging: false,
});

interface PageBody {
  rows: { id: string; candidate_name: string; status: string; score: number | null; relevance: number | null }[];
  cursor: string | null;
  total?: { value: number; exact: boolean };
  facets?: Record<string, Record<string, number>>;
  code?: string;
}

let sequence = 0;

function anApplication(fields: Partial<ApplicationDocument>): ApplicationDocument {
  sequence += 1;
  const id = `app_search_${String(sequence).padStart(2, '0')}`;
  return {
    id,
    organisation_id: 'org_search',
    revision: 1,
    candidate_id: `can_${id}`,
    candidate_name: 'Noah Roy',
    candidate_email: `${id}@example.com`,
    job_id: 'job_1',
    job_title: 'Accountant',
    department: 'Finance',
    location: 'Montréal',
    stage: 'screening',
    status: 'active',
    rejection_reason: null,
    owner_id: 'rec_1',
    source: 'career_site',
    tags: [],
    score: 50,
    applied_at: '2026-11-01T10:00:00.000Z',
    last_activity_at: '2026-11-02T10:00:00.000Z',
    updated_at: '2026-11-02T10:00:00.000Z',
    ...fields,
  };
}

const applications = {
  awaDiallo: anApplication({ candidate_name: 'Awa Diallo', job_title: 'Backend developer', score: 90 }),
  awaTremblay: anApplication({ candidate_name: 'Awa Tremblay', status: 'hired', score: null }),
  liamDiallo: anApplication({ candidate_name: 'Liam Diallo', stage: 'offer', status: 'hired', score: 10 }),
  chloeGagnon: anApplication({ candidate_name: 'Chloé Gagnon', job_title: 'Développeur backend', tags: ['bilingual'] }),
  emmaMartin: anApplication({ candidate_name: 'Emma Martin', stage: 'offer', source: 'referral', score: 75 }),
  otherOrganisation: anApplication({ organisation_id: 'org_other', candidate_name: 'Awa Diallo' }),
};

async function getPage(query: string): Promise<{ status: number; body: PageBody }> {
  const response = await server.inject({ method: 'GET', url: `/orgs/org_search/applications?${query}` });
  return { status: response.statusCode, body: response.json<PageBody>() };
}

async function getNames(query: string): Promise<string[]> {
  const page = await getPage(query);
  return page.body.rows.map((row) => row.candidate_name);
}

beforeAll(async () => {
  const applicationIndexRepository = createApplicationIndexRepository({
    searchIndexDriver: createElasticsearchIndexDriver({ url: searchUrl }),
    indexName,
  });
  await applicationIndexRepository.recreate();
  await applicationIndexRepository.saveAll(Object.values(applications));
  await applicationIndexRepository.publish();
});

afterAll(async () => {
  await server.close();
});

describe('search with relevance', () => {
  it("a search by a candidate's full name puts that candidate first", async () => {
    const names = await getNames('q=Awa%20Diallo');

    expect(names[0]).toBe('Awa Diallo');
  });

  it('a search by a full name also finds the candidates who share one of the names, after it', async () => {
    const names = await getNames('q=Awa%20Diallo');

    expect(new Set(names.slice(1))).toEqual(new Set(['Awa Tremblay', 'Liam Diallo']));
  });

  it('a name matches as it is typed', async () => {
    const names = await getNames('q=awa%20dia');

    expect(names[0]).toBe('Awa Diallo');
  });

  it('a name with a typing mistake still puts that candidate first', async () => {
    const names = await getNames('q=awa%20dialo');

    expect(names[0]).toBe('Awa Diallo');
  });

  it('a job title with a typing mistake still matches', async () => {
    const names = await getNames('q=acountant');

    expect(names).toContain('Emma Martin');
  });

  it('a name matches without its accents', async () => {
    const names = await getNames('q=chloe');

    expect(names).toEqual(['Chloé Gagnon']);
  });

  it('a job title matches in English', async () => {
    const names = await getNames('q=developers');

    expect(names).toContain('Awa Diallo');
  });

  it('a job title matches in French', async () => {
    const names = await getNames('q=d%C3%A9veloppeurs');

    expect(names).toContain('Chloé Gagnon');
  });

  it('a tag matches', async () => {
    const names = await getNames('q=bilingual');

    expect(names).toEqual(['Chloé Gagnon']);
  });

  it('each row of a search carries its relevance, best first', async () => {
    const page = await getPage('q=Awa%20Diallo');

    const relevances = page.body.rows.map((row) => row.relevance ?? 0);
    expect(relevances).toEqual([...relevances].sort((left, right) => right - left));
  });

  it('a search never returns the applications of another organisation', async () => {
    const page = await getPage('q=Awa%20Diallo');

    expect(page.body.rows.map((row) => row.id)).not.toContain(applications.otherOrganisation.id);
  });
});

describe('filters', () => {
  it('a status filter keeps only the applications in that status, with their exact total', async () => {
    const page = await getPage('status=hired');

    expect({ names: page.body.rows.map((row) => row.candidate_name).sort(), total: page.body.total }).toEqual({
      names: ['Awa Tremblay', 'Liam Diallo'],
      total: { value: 2, exact: true },
    });
  });

  it('filters on several fields all apply', async () => {
    const names = await getNames('stage=offer&source=referral');

    expect(names).toEqual(['Emma Martin']);
  });

  it('a candidate name filters by its start', async () => {
    const names = await getNames('candidate_name=chlo');

    expect(names).toEqual(['Chloé Gagnon']);
  });

  it('a score range keeps the applications within it', async () => {
    const names = await getNames('score.from=70&score.to=95&sort=-score');

    expect(names).toEqual(['Awa Diallo', 'Emma Martin']);
  });

  it("the facet of a filtered field still counts the field's other values", async () => {
    const page = await getPage('status=hired');

    expect(page.body.facets?.status).toEqual({ active: 3, hired: 2 });
  });

  it('the facets of other fields count only the filtered applications', async () => {
    const page = await getPage('status=hired');

    expect(page.body.facets?.stage).toEqual({ offer: 1, screening: 1 });
  });
});

describe('sorts', () => {
  it('a descending sort on score puts the applications without a score last', async () => {
    const names = await getNames('sort=-score');

    expect(names.at(-1)).toBe('Awa Tremblay');
  });

  it('a sort on the candidate name ignores accents and case', async () => {
    const names = await getNames('sort=candidate_name');

    expect(names).toEqual(['Awa Diallo', 'Awa Tremblay', 'Chloé Gagnon', 'Emma Martin', 'Liam Diallo']);
  });
});

async function pageOneRowAtATime(query: string): Promise<string[]> {
  const ids: string[] = [];
  let page = await getPage(`limit=1&${query}`);
  ids.push(...page.body.rows.map((row) => row.id));
  while (page.body.cursor !== null) {
    page = await getPage(`cursor=${page.body.cursor}`);
    ids.push(...page.body.rows.map((row) => row.id));
  }
  return ids;
}

describe('paging a view by cursor', () => {
  it.each([
    ['a search by relevance', 'q=awa%20diallo'],
    ['a sort on the folded candidate name', 'sort=candidate_name'],
    ['a sort on a date', 'sort=-applied_at'],
    ['a sort on score', 'sort=score'],
  ])('paging %s one row at a time gives the rows of one page, in its order', async (_name, query) => {
    const onePage = await getPage(`limit=100&${query}`);

    const ids = await pageOneRowAtATime(query);

    expect(ids).toEqual(onePage.body.rows.map((row) => row.id));
  });

  it('paging a filtered, sorted search serves each of its applications once, in order', async () => {
    const names: string[] = [];
    let page = await getPage('limit=1&stage=screening&sort=-score');
    names.push(...page.body.rows.map((row) => row.candidate_name));
    while (page.body.cursor !== null) {
      page = await getPage(`cursor=${page.body.cursor}`);
      names.push(...page.body.rows.map((row) => row.candidate_name));
    }

    expect(names).toEqual(['Awa Diallo', 'Chloé Gagnon', 'Awa Tremblay']);
  });

  it('a next page carries neither total nor facets', async () => {
    const first = await getPage('limit=1&q=diallo');

    const next = await getPage(`cursor=${first.body.cursor ?? ''}`);

    expect({ total: next.body.total, facets: next.body.facets }).toEqual({ total: undefined, facets: undefined });
  });
});

describe('refused requests', () => {
  it.each([
    ['rejection_reason=salary', 'unsupported_filter'],
    ['sort=location', 'unsupported_sort'],
    ['sort=relevance', 'unsupported_sort'],
    ['status=archived', 'invalid_filter'],
    ['applied_at.from=yesterday', 'invalid_filter'],
  ])('%s is refused with %s', async (query, code) => {
    const page = await getPage(query);

    expect({ status: page.status, code: page.body.code }).toEqual({ status: 400, code });
  });

  it('a cursor sent with a filter is refused', async () => {
    const first = await getPage('limit=1');

    const page = await getPage(`cursor=${first.body.cursor ?? ''}&status=new`);

    expect({ status: page.status, code: page.body.code }).toEqual({ status: 400, code: 'cursor_with_params' });
  });
});
