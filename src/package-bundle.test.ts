/**
 * Regression guard for a bundled copy of @mysten/sui in dist/.
 *
 * resolve() returns a Transaction that the consumer builds with its own
 * SuiGrpcClient. If dist/ carries its own @mysten/sui, that Transaction is
 * serialized with this package's BCS schema while the consumer's client fills
 * it with data from a newer SDK. A newer expiration kind then fails with
 * "Expected object with one key, but found 0 for type TransactionExpiration".
 * The consumer's @mysten/sui must be the only copy at runtime.
 */

import { describe, expect, test } from 'bun:test';

import { $ } from 'bun';

const root = `${import.meta.dir}/../`;

describe('published package', () => {
  test('build output imports @mysten/sui instead of inlining it', async () => {
    await $`bun run build`.cwd(root).quiet();
    const bundle = await Bun.file(`${root}dist/index.js`).text();

    const inlined = bundle.split('\n').filter((line) => line.startsWith('// node_modules/'));
    expect(inlined).toEqual([]);
    expect(bundle).toContain('from "@mysten/sui/transactions"');
  }, 60_000);

  test('@mysten/sui is a peer dependency so the consumer provides it', async () => {
    const pkg = await Bun.file(`${root}package.json`).json();

    expect(pkg.dependencies?.['@mysten/sui']).toBeUndefined();
    expect(pkg.peerDependencies?.['@mysten/sui']).toBeDefined();
  });
});
