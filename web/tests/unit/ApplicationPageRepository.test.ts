// A page that cannot be read is reported as unavailable, whatever the network failure below it.
import { describe, expect, it } from 'vitest';
import { ApplicationPageUnavailable } from '../../src/applications/errors/ApplicationPageErrors.ts';
import { createApplicationPageRepository } from '../../src/applications/repositories/ApplicationPageRepository.ts';
import { HttpRequestFailure } from '../../src/common/drivers/HttpDriver.ts';
import { noApplicationCriteria } from '../../src/applications/models/ApplicationCriteria.ts';

describe('ApplicationPageRepository', () => {
  it('a request the API does not answer makes the page unavailable', async () => {
    const repository = createApplicationPageRepository({
      httpDriver: { getJson: () => Promise.reject(new HttpRequestFailure('No answer.')) },
      organisationId: 'org_0001',
      pageSize: 100,
    });

    const read = repository.getPage({ criteria: noApplicationCriteria, cursor: null });

    await expect(read).rejects.toThrow(ApplicationPageUnavailable);
  });
});
