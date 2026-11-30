import { readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createRsbuild } from '@rsbuild/core';
import MiniCssExtractPlugin from 'mini-css-extract-plugin';
import { build as viteBuild } from 'vite';
import webpack from 'webpack';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

const listFiles = (dir, extensions) => readdirSync(dir, { recursive: true })
    .map((file) => join(dir, file))
    .filter((file) => extensions.some((extension) => file.endsWith(extension)) && statSync(file).isFile());

const statsWarnings = (stats) => stats.toJson({ all: false, warnings: true }).warnings
    .map((warning) => (typeof warning === 'string' ? warning : warning.message));

async function buildWithWebpack({ entry, outDir, library }) {
    const filename = library ? 'entry.mjs' : 'main.js';
    const config = {
        mode: 'production',
        context: root,
        entry,
        output: { path: outDir, filename },
        performance: { hints: false },
    };

    if (library) {
        config.experiments = { outputModule: true };
        config.output = { ...config.output, module: true, library: { type: 'module' } };
        config.module = {
            rules: [
                { test: /\.css$/, use: [MiniCssExtractPlugin.loader, 'css-loader'] },
                { test: /\.(png|gif|svg)$/, type: 'asset/resource' },
            ],
        };
        config.plugins = [new MiniCssExtractPlugin()];
    }

    const stats = await new Promise((resolvePromise, reject) => {
        webpack(config, (error, result) => (error ? reject(error) : resolvePromise(result)));
    });

    if (stats.hasErrors()) {
        throw new Error(stats.toString({ all: false, errors: true }));
    }

    return { entryFile: join(outDir, filename), warnings: statsWarnings(stats) };
}

async function buildWithVite({ entry, outDir, library }) {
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
    const filename = library ? 'entry.mjs' : 'entry.js';
    const build = library
        ? { lib: { entry, formats: ['es'], fileName: () => filename } }
        : { rolldownOptions: { input: entry, output: { entryFileNames: filename } } };

    await viteBuild({
        root: dirname(entry),
        configFile: false,
        logLevel: 'warn',
        customLogger: logger,
        build: { outDir, emptyOutDir: true, ...build },
    });

    return { entryFile: join(outDir, filename), warnings };
}

async function buildWithRsbuild({ entry, outDir, library }) {
    const rsbuild = await createRsbuild({
        cwd: root,
        rsbuildConfig: {
            source: { entry: { index: entry } },
            logLevel: 'warn',
            output: {
                distPath: { root: outDir },
                filenameHash: false,
                cleanDistPath: false,
                ...(library ? { module: true } : {}),
            },
            // Rsbuild targets applications; the library type makes the entry chunk keep its exports.
            ...(library ? { tools: { htmlPlugin: false, rspack: { output: { library: { type: 'module' } } } } } : {}),
        },
    });

    const { stats, close } = await rsbuild.build();
    await close();

    return { entryFile: join(outDir, 'static/js/index.js'), warnings: statsWarnings(stats) };
}

const builders = { webpack: buildWithWebpack, vite: buildWithVite, rsbuild: buildWithRsbuild };

export async function build(bundler, { entry, outDir, library = false }) {
    const { entryFile, warnings } = await builders[bundler]({ entry, outDir, library });

    return {
        entryFile,
        jsFiles: listFiles(outDir, ['.js', '.mjs']),
        cssFiles: listFiles(outDir, ['.css']),
        warnings,
    };
}
