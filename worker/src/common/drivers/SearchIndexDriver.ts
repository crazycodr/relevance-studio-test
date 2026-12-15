import { Client } from '@elastic/elasticsearch';
import type { estypes } from '@elastic/elasticsearch';
import { CodedError } from '../errors/CodedError.ts';

/** Settings and mappings of an index, created together. */
export interface IndexDefinition {
  settings: estypes.IndicesIndexSettings;
  mappings: estypes.MappingTypeMapping;
}

/** The search index refused or did not answer a write. */
export class SearchIndexDriverFailure extends CodedError {
  readonly code = 'search_index_driver_failure';
}

export interface VersionedDocument {
  id: string;
  /** External version: a write with a version not above the stored one is refused by the index. */
  version: number;
  body: object;
}

export interface BulkWriteResult {
  written: number;
  /** Documents the index already held at the same or a newer version: not an error. */
  outdated: number;
}

export interface SearchIndexDriver {
  /**
   * Drops the index if it exists, then creates it with its settings and mappings.
   * @throws {SearchIndexDriverFailure} when the index refuses or does not answer.
   */
  recreateIndex: (index: string, definition: IndexDefinition) => Promise<void>;
  /**
   * Writes documents in one bulk request, each with its external version.
   * @throws {SearchIndexDriverFailure} when the index refuses a document for another reason than its version.
   */
  writeVersioned: (index: string, documents: VersionedDocument[]) => Promise<BulkWriteResult>;
  /**
   * Makes every write visible to searches.
   * @throws {SearchIndexDriverFailure} when the index does not answer.
   */
  refresh: (index: string) => Promise<void>;
}

/** The only code of the worker that talks to Elasticsearch. */
export function createElasticsearchIndexDriver(settings: { url: string }): SearchIndexDriver {
  const client = new Client({ node: settings.url });

  return Object.freeze({
    async recreateIndex(index: string, definition: IndexDefinition): Promise<void> {
      try {
        await client.indices.delete({ index, ignore_unavailable: true });
        await client.indices.create({
          index,
          mappings: definition.mappings,
          settings: { ...definition.settings, number_of_replicas: 0 },
        });
      } catch (cause) {
        throw new SearchIndexDriverFailure(`The index ${index} could not be created.`, { cause });
      }
    },

    async writeVersioned(index: string, documents: VersionedDocument[]): Promise<BulkWriteResult> {
      const operations = documents.flatMap((document) => [
        { index: { _index: index, _id: document.id, version: document.version, version_type: 'external' as const } },
        document.body,
      ]);
      let response: estypes.BulkResponse;
      try {
        response = await client.bulk({ operations });
      } catch (cause) {
        throw new SearchIndexDriverFailure(`The index ${index} did not answer a bulk write.`, { cause });
      }
      return readBulkResult(response);
    },

    async refresh(index: string): Promise<void> {
      try {
        await client.indices.refresh({ index });
      } catch (cause) {
        throw new SearchIndexDriverFailure(`The index ${index} could not be refreshed.`, { cause });
      }
    },
  });
}

/** @throws {SearchIndexDriverFailure} when a document was refused for another reason than its version. */
function readBulkResult(response: estypes.BulkResponse): BulkWriteResult {
  let outdated = 0;
  for (const item of response.items) {
    const error = item.index?.error;
    if (error?.type === 'version_conflict_engine_exception') {
      outdated += 1;
    } else if (error !== undefined) {
      throw new SearchIndexDriverFailure(`A document was refused: ${error.type} ${error.reason ?? ''}`);
    }
  }
  return { written: response.items.length - outdated, outdated };
}
