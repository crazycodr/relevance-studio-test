import type { OrganisationVolume } from './OrganisationDataService.ts';
import type { OrganisationDataService } from './OrganisationDataService.ts';
import type { OrganisationData } from '../models/SeedData.ts';

interface Saving<Model> {
  saveAll: (models: Model[]) => Promise<void>;
}

export interface SeedDependencies {
  organisationDataService: OrganisationDataService;
  organisationRepository: Saving<OrganisationData['organisation']> & { removeAll: () => Promise<void> };
  recruiterRepository: Saving<OrganisationData['recruiters'][number]>;
  jobOpeningRepository: Saving<OrganisationData['jobOpenings'][number]>;
  candidateRepository: Saving<OrganisationData['candidates'][number]>;
  applicationRepository: Saving<OrganisationData['applications'][number]>;
  /** Rebuilds the search index from the database, the source of truth. */
  reindexAll: () => Promise<number>;
}

/** Replaces all data by freshly generated organisations, then indexes them, so the grid shows them. */
export function createSeedService(dependencies: SeedDependencies) {
  return Object.freeze({
    /**
     * Generates, stores and indexes the given organisations; returns how many applications were indexed.
     * @throws {SeedStorageFailure} when the database refuses the data.
     * @throws {ApplicationRecordsUnavailable} when the indexing cannot read the database.
     * @throws {ApplicationIndexUnavailable} when the indexing cannot write the index.
     */
    async seed(volumes: OrganisationVolume[]): Promise<number> {
      await dependencies.organisationRepository.removeAll();
      for (const volume of volumes) {
        const data = dependencies.organisationDataService.generate(volume);
        await dependencies.organisationRepository.saveAll([data.organisation]);
        await dependencies.recruiterRepository.saveAll(data.recruiters);
        await dependencies.jobOpeningRepository.saveAll(data.jobOpenings);
        await dependencies.candidateRepository.saveAll(data.candidates);
        await dependencies.applicationRepository.saveAll(data.applications);
      }
      return dependencies.reindexAll();
    },
  });
}
