// @vitest-environment node
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, describe, expect, it } from 'vitest';

import { build, root } from './build.js';

const entry = join(root, 'test/build/fixture/entry.js');
const iconDir = join(root, 'fontawesome/icons/solid');
// Starts with the marker M277.8 8.6c-12.3-11.4; extended because house variants share that prefix.
const housePath = 'M277.8 8.6c-12.3-11.4-31.3-11.4-43.5 0l-224 208c-9.6 9-12.8 22.9-8 35.1S18.8 272 32 272l16 0 0 176c0 35.3 28.7 64 64 64l288 0c35.3 0 64-28.7 64-64l0-176 16 0c13.2 0 25-8.1 29.8-20.3s1.6-26.2-8-35.1l-224-208zM240 320';

const tempDirs = [];

const createOutDir = (name) => {
    const dir = mkdtempSync(join(tmpdir(), `cowegis-${name}-`));
    tempDirs.push(dir);

    return dir;
};

const assertSplit = ({ entryFile, jsFiles }) => {
    const others = jsFiles.filter((file) => file !== entryFile);
    const iconCount = readdirSync(iconDir).length;

    expect(others.length).toBeGreaterThanOrEqual(iconCount);
    expect(readFileSync(entryFile, 'utf8')).not.toContain(housePath);
    expect(others.filter((file) => readFileSync(file, 'utf8').includes(housePath))).toHaveLength(1);
};

afterAll(() => {
    tempDirs.forEach((dir) => rmSync(dir, { recursive: true, force: true }));
});

describe('bundler-neutral icon splitting', () => {
    it.each([
        ['webpack', 'webpack'],
        ['Vite', 'vite'],
        ['Rsbuild', 'rsbuild'],
    ])('splits one chunk per icon with %s', async (name, bundler) => {
        const result = await build(bundler, { entry, outDir: createOutDir(bundler) });

        expect(result.warnings).toEqual([]);
        assertSplit(result);
    });
});
