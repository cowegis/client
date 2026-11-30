import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { createElement } from '../helpers';
import { controls, icons, layers } from '../smoke/fixtures';

import { build, root } from './build.js';

const entry = join(root, 'test/build/fixture/bundle-entry.js');

// Warnings caused by third-party packages that no bundler configuration can avoid, keyed by bundler.
const allowedWarnings = {
    webpack: [],
    vite: [],
    rsbuild: [],
};

const selectors = [
    '.leaflet-bar',
    '.leaflet-pm-toolbar',
    '.leaflet-control-geocoder',
    '.leaflet-fullscreen-icon',
    '.leaflet-control-loading',
    '.leaflet-cluster-anim',
    '.marker-cluster',
    '.leaflet-gesture-handling',
    'spinner-line-fade-more',
    '.cowegis-marker-icon',
    ':host',
];

function flushPromises() {
    return new Promise((resolve) => setTimeout(resolve, 0));
}

export function defineFullBundleTests(bundler) {
    describe(`complete bundle built with ${bundler}`, () => {
        let outDir;
        let result;
        let bundle;

        beforeAll(async () => {
            outDir = mkdtempSync(join(tmpdir(), `cowegis-bundle-${bundler}-`));
            result = await build(bundler, { entry, outDir, library: true });
            bundle = await import(pathToFileURL(result.entryFile).href);
        });

        afterAll(() => {
            if (outDir) {
                rmSync(outDir, { recursive: true, force: true });
            }
        });

        afterEach(() => {
            vi.unstubAllGlobals();
            document.body.innerHTML = '';
        });

        it('builds without errors', () => {
            const allowed = allowedWarnings[bundler];

            expect(result.warnings.filter((warning) => !allowed.some((pattern) => pattern.test(warning)))).toEqual([]);
        });

        it('registers all types', () => {
            expect(Object.keys(bundle.controlTypes.factories).sort()).toEqual(Object.keys(controls).sort());
            expect(Object.keys(bundle.layerTypes.factories).sort()).toEqual(Object.keys(layers).sort());
            expect(Object.keys(bundle.iconTypes.factories).sort()).toEqual(Object.keys(icons).sort());
        });

        describe('creates every control, layer and icon', () => {
            beforeEach(() => {
                vi.stubGlobal('fetch', vi.fn(async () => ({ json: async () => ({ elements: [] }) })));
            });

            it.each(Object.entries(controls))('control %s', async (type, config) => {
                const element = createElement({ leaflet: bundle.leaflet });
                const factory = await bundle.controlTypes.get(type);
                const control = await factory(structuredClone(config), element);

                // leaflet-control-geocoder 4 mixes in L.Control instead of extending it, so instanceof is not reliable.
                element.map.addControl(control);
                expect(control.getContainer()).toBeInstanceOf(HTMLElement);
                element.map.removeControl(control);
            });

            it.each(Object.entries(layers))('layer %s', async (type, config) => {
                const element = createElement({ leaflet: bundle.leaflet });
                const factory = await bundle.layerTypes.get(type);
                const layer = await factory(structuredClone(config), element);

                expect(layer).toBeInstanceOf(bundle.leaflet.Layer);
                element.map.addLayer(layer);
                expect(element.map.hasLayer(layer)).toBe(true);

                await flushPromises();
                element.map.removeLayer(layer);
            });

            it.each(Object.entries(icons))('icon %s', async (type, config) => {
                const element = createElement({ leaflet: bundle.leaflet });
                const factory = await bundle.iconTypes.get(type);
                const icon = await factory(structuredClone(config), {}, element);

                expect(icon).toBeInstanceOf(bundle.leaflet.Icon);
                expect(icon.createIcon()).toBeInstanceOf(HTMLElement);
            });
        });

        it('loads Font Awesome icons from their chunks', async () => {
            const element = createElement({ leaflet: bundle.leaflet });
            const factory = await bundle.iconTypes.get('fontAwesome');
            const icon = await factory({ options: { icon: 'house' } }, {}, element);
            const container = icon.createIcon();

            await vi.waitFor(() => expect(container.querySelector('svg.cowegis-marker-icon')).not.toBeNull());
        });

        it('attaches the leaflet plugins to the bundled leaflet', () => {
            expect(typeof bundle.leaflet.markerClusterGroup).toBe('function');
            expect(typeof bundle.leaflet.tileLayer.provider).toBe('function');
            expect(typeof bundle.leaflet.Control.Loading).toBe('function');
        });

        it('uses the embedded marker images', () => {
            const src = new bundle.leaflet.Icon.Default().createIcon().getAttribute('src');

            expect(src.startsWith('data:image/png;base64,')).toBe(true);
        });

        it('bundles all styles', () => {
            const css = result.cssFiles.map((file) => readFileSync(file, 'utf8')).join('\n');

            expect(result.cssFiles.length).toBeGreaterThan(0);
            selectors.forEach((selector) => expect(css).toContain(selector));
        });
    });
}
