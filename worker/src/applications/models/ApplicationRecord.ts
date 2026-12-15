/** An application as stored in the database, with what it shows of its candidate and job opening. */
export interface ApplicationRecord {
  id: string;
  organisationId: string;
  revision: number;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  jobOpeningId: string;
  jobTitle: string;
  department: string;
  location: string;
  stage: string;
  status: string;
  rejectionReason: string | null;
  ownerId: string;
  source: string;
  tags: string[];
  score: number | null;
  appliedAt: Date;
  lastActivityAt: Date;
  updatedAt: Date;
}
