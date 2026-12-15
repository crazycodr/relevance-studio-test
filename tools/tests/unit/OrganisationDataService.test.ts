// The generator gives one organisation in the proportions of the brief, the same data for the same seed.
import { describe, expect, it } from 'vitest';
import { createSeededRandomDriver } from '../../src/seed/drivers/SeededRandomDriver.ts';
import { createOrganisationDataService } from '../../src/seed/services/OrganisationDataService.ts';

function aService(seed = 7) {
  return createOrganisationDataService({
    random: createSeededRandomDriver(seed),
    referenceDate: new Date('2026-12-01T00:00:00Z'),
  });
}

const volume = { organisationId: 'org_test', applicationCount: 500 };

describe('OrganisationDataService', () => {
  it('the organisation gets the number of applications asked for', () => {
    const data = aService().generate(volume);

    expect(data.applications).toHaveLength(500);
  });

  it('the same seed gives the same applications', () => {
    const first = aService().generate(volume);

    const second = aService().generate(volume);

    expect(second.applications).toEqual(first.applications);
  });

  it('every application belongs to the generated organisation', () => {
    const data = aService().generate(volume);

    expect(new Set(data.applications.map((application) => application.organisationId))).toEqual(new Set(['org_test']));
  });

  it('only rejected applications carry a rejection reason', () => {
    const data = aService().generate(volume);

    const withReason = data.applications.filter((application) => application.rejectionReason !== null);
    expect(new Set(withReason.map((application) => application.status))).toEqual(new Set(['rejected']));
  });

  it('application IDs are unique', () => {
    const data = aService().generate(volume);

    expect(new Set(data.applications.map((application) => application.id)).size).toBe(500);
  });
});
