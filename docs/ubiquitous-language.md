# Ubiquitous language

The project's single vocabulary (base ADR 0003). A domain word not listed here is added here first.

| Term | Meaning |
|---|---|
| **Application** | One candidate's application to one job opening, owned by an organisation. The row of the grid. |
| **Organisation** | The customer account that owns applications and the recruiters who work on them. Every read is scoped to one organisation. |
| **Recruiter** | A user of an organisation who reviews and changes applications. Several recruiters work on the same applications at once. |
| **Application grid** | The screen listing an organisation's applications as rows, with filters, sorts and inline changes. |
| **Filter** | A condition on application fields that narrows the rows of the grid. |
| **Sort** | The order of the rows, on one or more fields, always ending with a unique tie-breaker so the order is total. |
| **View** | A filter and a sort together: what the grid currently shows. |
| **Page** | A bounded run of consecutive rows of a view, fetched in one request. |
| **Cursor** | An opaque token marking a position in a view, from which the next or previous page is read. |
| **First screen** | The rows visible without scrolling when the grid opens, and what the recruiter sees first. |
| **Total** | The number of rows a view holds; may be an estimate on large views. |
| **Revision** | The version number of one application, raised on every change; used to detect concurrent changes. |
| **Conflict** | A change sent against a revision that is no longer the current one. |
| **Change feed** | The stream of application changes of an organisation, which keeps open grids up to date. |
| **Search key** | The hash of everything that affects a search (organisation, filters, sort, search text, relevance settings). Names one cached list of application IDs while a recruiter pages through it. |
| **ID cache** | The short-lived store of application IDs per search key, in result order. Holds IDs only, never content. |
