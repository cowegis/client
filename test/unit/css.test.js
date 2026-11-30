import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const root = resolve(__dirname, '../..');
const entry = readFileSync(resolve(root, 'css/cowegis.css'), 'utf8');
const imports = [...entry.matchAll(/@import\s+'([^']+)';/g)].map((match) => match[1]);

describe('css/cowegis.css', () => {
    it('imports all styles in order', () => {
        expect(imports).toEqual([
            'leaflet/dist/leaflet.css',
            '@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css',
            'leaflet-control-geocoder/dist/Control.Geocoder.css',
            'leaflet.fullscreen/dist/Control.FullScreen.css',
            'leaflet-loading/src/Control.Loading.css',
            'leaflet.markercluster/dist/MarkerCluster.css',
            'leaflet.markercluster/dist/MarkerCluster.Default.css',
            '@raruto/leaflet-gesture-handling/dist/leaflet-gesture-handling.css',
            'spin.js/spin.css',
            './loading.css',
            './icon.css',
            './fullscreen.css',
        ]);
    });

    it('imports only existing files', () => {
        for (const path of imports) {
            const file = path.startsWith('./')
                ? resolve(root, 'css', path)
                : resolve(root, 'node_modules', path);

            expect(existsSync(file), path).toBe(true);
        }
    });

    it('contains nothing but imports', () => {
        const rest = entry.replace(/@import\s+'[^']+';/g, '').replace(/\/\*[\s\S]*?\*\//g, '');

        expect(rest.trim()).toBe('');
    });
});

describe('js/client.js', () => {
    it('imports only the stylesheet entry', () => {
        const source = readFileSync(resolve(root, 'js/client.js'), 'utf8');
        const styles = [...source.matchAll(/^import\s+'([^']+\.css)';/gm)].map((match) => match[1]);

        expect(styles).toEqual(['../css/cowegis.css']);
    });
});
