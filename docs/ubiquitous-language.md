# Ubiquitous language

The project's single vocabulary (base ADR 0003). A domain word not listed here is added here first.

| Term | Meaning |
|---|---|
| **Application** | One candidate's application to one job opening, owned by an organisation. The row of the grid. |
| **Organisation** | The customer account that owns applications and the recruiters who work on them. Every read is scoped to one organisation. |
| **Candidate** | A person who applies to job openings of an organisation; may apply several times. |
| **Job opening** | A position an organisation recruits for, with its title, department and location. |
| **Stage** | Where an application stands in the hiring process: applied, screening, interview, assessment, offer. |
| **Status** | The state of an application: new, active, on hold, rejected, withdrawn, hired. |
| **Owner** | The recruiter responsible for an application. |
| **Source** | Where an application came from (career site, referral, job board…). |
| **Tag** | A free label an organisation puts on applications. |
| **Score** | A number from 0 to 100 summarising the evaluations of an application; may be absent. |
| **Recruiter** | A user of an organisation who reviews and changes applications. Several recruiters work on the same applications at once. |
| **Application grid** | The screen listing an organisation's applications as rows, with filters, sorts and inline changes. |
| **Filter** | A condition on application fields that narrows the rows of the grid. |
| **Sort** | The order of the rows, on one or more fields, always ending with a unique tie-breaker so the order is total. |
| **Facet** | The number of rows of a view per value of one field (stage, status, department, source), counted with every filter but that field's own. |
| **Search text** | The words a recruiter types to search; matched against the candidate name, the job title and the tags, and ranked by relevance. |
| **View** | A filter and a sort together: what the grid currently shows. |
| **Page** | A bounded run of consecutive rows of a view, fetched in one request. |
| **Cursor** | An opaque token marking a position in a view, from which the next page is read. It carries the search parameters, so the server can rebuild an expired search key. |
| **First screen** | The rows visible without scrolling when the grid opens, and what the recruiter sees first. |
| **Total** | The number of rows a view holds; may be an estimate on large views. |
| **Revision** | The version number of one application, raised on every change; used to detect concurrent changes. |
| **Conflict** | A change sent against a revision that is no longer the current one. |
| **Search index** | The denormalised copy of every application the grid reads, filters, sorts and searches. The list never reads the database. |
| **Indexing queue** | The ordered messages (application ID and revision) that tell workers an application changed. |
| **Indexing worker** | Reads a changed application from the database and writes its document to the search index, versioned by revision. |
| **Index check** | The scheduled worker that finds applications whose revision in the index is behind the database, and queues them again. |
| **Relevance** | The score of an application for the search text, used as the default sort when there is one. |
| **Search key** | The hash of everything that affects a search (organisation, filters, sort, search text, relevance settings). Names one cached list of application IDs while a recruiter pages through it. |
| **ID cache** | The short-lived store of application IDs per search key, in result order. Holds IDs only, never content. |
