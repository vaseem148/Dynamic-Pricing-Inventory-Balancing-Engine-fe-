// Writes the types of the API from its OpenAPI document.
//   pnpm gen:api                         the API runs on http://127.0.0.1:4020
//   pnpm gen:api path/to/openapi.yaml    a saved copy (JSON or YAML)
// The result is committed, so a build never needs a running API.
import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import openapiTS, { astToString } from 'openapi-typescript';

const source = process.argv[2] ?? process.env.OPENAPI_URL ?? 'http://127.0.0.1:4020/api/v1/openapi.json';
const address = /^https?:/.test(source) ? new URL(source) : pathToFileURL(source);

const header = '// Written by `pnpm gen:api` from the OpenAPI document of the Thaman API. Do not edit.\n\n';
const types = astToString(await openapiTS(address, { defaultNonNullable: false }));
await writeFile(new URL('../src/lib/api/schema.d.ts', import.meta.url), header + types);
console.log(`Wrote src/lib/api/schema.d.ts from ${source}`);
