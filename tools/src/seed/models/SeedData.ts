export interface Organisation {
  id: string;
  name: string;
}

export interface Recruiter {
  id: string;
  organisationId: string;
  name: string;
}

export interface JobOpening {
  id: string;
  organisationId: string;
  title: string;
  department: string;
  location: string;
}

export interface Candidate {
  id: string;
  organisationId: string;
  name: string;
  email: string;
}

export interface Application {
  id: string;
  organisationId: string;
  candidateId: string;
  jobOpeningId: string;
  ownerId: string;
  stage: string;
  status: string;
  rejectionReason: string | null;
  source: string;
  tags: string[];
  score: number | null;
  appliedAt: Date;
  lastActivityAt: Date;
}

/** Everything generated for one organisation. */
export interface OrganisationData {
  organisation: Organisation;
  recruiters: Recruiter[];
  jobOpenings: JobOpening[];
  candidates: Candidate[];
  applications: Application[];
}
