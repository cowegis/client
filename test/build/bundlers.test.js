// @vitest-environment node
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createRsbuild } from '@rsbuild/core';
import { build as viteBuild } from 'vite';
import webpack from 'webpack';
import { afterAll, describe, expect, it } from 'vitest';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const fixtureDir = join(root, 'test/build/fixture');
const entry = join(fixtureDir, 'entry.js');
const iconDir = join(root, 'fontawesome/icons/solid');
// Starts with the marker M277.8 8.6c-12.3-11.4; extended because house variants share that prefix.
const housePath = 'M277.8 8.6c-12.3-11.4-31.3-11.4-43.5 0l-224 208c-9.6 9-12.8 22.9-8 35.1S18.8 272 32 272l16 0 0 176c0 35.3 28.7 64 64 64l288 0c35.3 0 64-28.7 64-64l0-176 16 0c13.2 0 25-8.1 29.8-20.3s1.6-26.2-8-35.1l-224-208zM240 320';

const tempDirs = [];

const createOutDir = (name) => {
    const dir = mkdtempSync(join(tmpdir(), `cowegis-${name}-`));
    tempDirs.push(dir);

    return dir;
};

const listJsFiles = (dir) => readdirSync(dir, { recursive: true })
    .filter((file) => file.endsWith('.js') && statSync(join(dir, file)).isFile())
    .map((file) => join(dir, file));

const assertSplit = (outDir, entryFile) => {
    const entryPath = join(outDir, entryFile);
    const others = listJsFiles(outDir).filter((file) => file !== entryPath);
    const iconCount = readdirSync(iconDir).length;

    expect(others.length).toBeGreaterThanOrEqual(iconCount);
    expect(readFileSync(entryPath, 'utf8')).not.toContain(housePath);
    expect(others.filter((file) => readFileSync(file, 'utf8').includes(housePath))).toHaveLength(1);
};

afterAll(() => {
    tempDirs.forEach((dir) => rmSync(dir, { recursive: true, force: true }));
});

describe('bundler-neutral icon splitting', () => {
    it('splits one chunk per icon with webpack', async () => {
        const outDir = createOutDir('webpack');
        const stats = await new Promise((resolvePromise, reject) => {
            webpack({
                mode: 'production',
                context: root,
                entry,
                output: { path: outDir, filename: 'main.js' },
                performance: { hints: false },
            }, (error, result) => (error ? reject(error) : resolvePromise(result)));
        });

        expect(stats.hasErrors()).toBe(false);
        expect(stats.hasWarnings()).toBe(false);
        assertSplit(outDir, 'main.js');
    });

    it('splits one chunk per icon with Vite', async () => {
        const outDir = createOutDir('vite');
        const warnings = [];
        const logger = {
            hasWarned: false,
            info: () => {},
            warn: (message) => warnings.push(message),
            warnOnce: (message) => warnings.push(message),
            error: () => {},
            clearScreen: () => {},
            hasErrorLogged: () => false,
        };

        await viteBuild({
            root: fixtureDir,
            configFile: false,
            logLevel: 'warn',
            customLogger: logger,
            build: {
                outDir,
                emptyOutDir: true,
                rolldownOptions: {
                    input: entry,
                    output: { entryFileNames: 'entry.js' },
                },
            },
        });

        expect(warnings).toEqual([]);
        assertSplit(outDir, 'entry.js');
    });

    it('splits one chunk per icon with Rsbuild', async () => {
        const outDir = createOutDir('rsbuild');
        const rsbuild = await createRsbuild({
            cwd: root,
            rsbuildConfig: {
                source: { entry: { index: entry } },
                logLevel: 'warn',
                output: { distPath: { root: outDir }, filenameHash: false, cleanDistPath: false },
            },
        });

        await rsbuild.build();

        assertSplit(outDir, 'static/js/index.js');
    });
});
