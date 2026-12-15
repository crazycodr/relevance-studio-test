import { applicationStageValues, applicationStatusValues } from '../../common/contract/openapi.generated.ts';
import {
  departments,
  firstNames,
  jobTitles,
  lastNames,
  locations,
  rejectionReasons,
  sources,
  tags,
} from '../constants/seedVocabulary.ts';
import type { RandomDriver } from '../drivers/SeededRandomDriver.ts';
import type { Application, Candidate, JobOpening, OrganisationData, Recruiter } from '../models/SeedData.ts';

export interface OrganisationVolume {
  organisationId: string;
  applicationCount: number;
}

const minuteInMilliseconds = 60 * 1000;
const dayInMilliseconds = 24 * 60 * minuteInMilliseconds;

/** Generates the data of one organisation, in the proportions of the brief, from injected randomness and time. */
export function createOrganisationDataService(dependencies: { random: RandomDriver; referenceDate: Date }) {
  const { random, referenceDate } = dependencies;

  /** @throws {RangeError} when the list is empty. */
  function pick<Value>(values: readonly Value[]): Value {
    const value = values[Math.floor(random.nextFraction() * values.length)];
    if (value === undefined) {
      throw new RangeError('Cannot pick from an empty list.');
    }
    return value;
  }

  function integerBetween(minimum: number, maximum: number): number {
    return minimum + Math.floor(random.nextFraction() * (maximum - minimum + 1));
  }

  function personName(): string {
    return `${pick(firstNames)} ${pick(lastNames)}`;
  }

  function padded(sequence: number): string {
    return String(sequence).padStart(7, '0');
  }

  function generateApplication(
    context: { organisationId: string; candidates: Candidate[]; jobOpenings: JobOpening[]; recruiters: Recruiter[] },
    sequence: number,
  ): Application {
    const status = pick(applicationStatusValues);
    // Within the last two years, to the minute.
    const appliedAt = new Date(referenceDate.getTime() - integerBetween(0, 730 * 24 * 60) * minuteInMilliseconds);
    const applicationTags = Array.from({ length: integerBetween(0, 3) }, () => pick(tags));
    return {
      id: `app_${context.organisationId}_${padded(sequence)}`,
      organisationId: context.organisationId,
      candidateId: pick(context.candidates).id,
      jobOpeningId: pick(context.jobOpenings).id,
      ownerId: pick(context.recruiters).id,
      stage: pick(applicationStageValues),
      status,
      rejectionReason: status === 'rejected' ? pick(rejectionReasons) : null,
      source: pick(sources),
      tags: [...new Set(applicationTags)],
      score: random.nextFraction() < 0.2 ? null : integerBetween(0, 100),
      appliedAt,
      lastActivityAt: new Date(appliedAt.getTime() + integerBetween(0, 60) * dayInMilliseconds),
    };
  }

  return Object.freeze({
    /** Generates one organisation with its recruiters, job openings, candidates and applications. */
    generate(volume: OrganisationVolume): OrganisationData {
      const { organisationId, applicationCount } = volume;
      // Proportions of the brief: about 0.7 candidate per application, one job opening per 50 applications.
      const recruiters = Array.from({ length: Math.max(1, Math.ceil(applicationCount / 1000)) }, (_value, i) => ({
        id: `rec_${organisationId}_${padded(i + 1)}`,
        organisationId,
        name: personName(),
      }));
      const jobOpenings = Array.from({ length: Math.max(1, Math.ceil(applicationCount / 50)) }, (_value, i) => ({
        id: `job_${organisationId}_${padded(i + 1)}`,
        organisationId,
        title: pick(jobTitles),
        department: pick(departments),
        location: pick(locations),
      }));
      const candidates = Array.from({ length: Math.max(1, Math.ceil(applicationCount * 0.7)) }, (_value, i) => {
        const name = personName();
        const emailName = name
          .normalize('NFD')
          .replace(/[^A-Za-z ]/g, '')
          .toLowerCase()
          .replace(' ', '.');
        return {
          id: `can_${organisationId}_${padded(i + 1)}`,
          organisationId,
          name,
          email: `${emailName}.${i + 1}@example.com`,
        };
      });
      const context = { organisationId, candidates, jobOpenings, recruiters };
      const applications = Array.from({ length: applicationCount }, (_value, i) => generateApplication(context, i + 1));
      return {
        organisation: { id: organisationId, name: `Organisation ${organisationId}` },
        recruiters,
        jobOpenings,
        candidates,
        applications,
      };
    },
  });
}

export type OrganisationDataService = ReturnType<typeof createOrganisationDataService>;
