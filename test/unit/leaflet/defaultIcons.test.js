import { readFileSync } from 'node:fs';
import path from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import defaultIcons from '../../../js/leaflet/defaultIcons';
import leaflet from '../../../js/leaflet/index';

const imagesDir = path.resolve(import.meta.dirname, '../../../node_modules/leaflet/dist/images');
const files = {
    iconUrl: 'marker-icon.png',
    iconRetinaUrl: 'marker-icon-2x.png',
    shadowUrl: 'marker-shadow.png',
};

describe('default marker icons', () => {
    afterEach(() => {
        leaflet.Icon.Default.mergeOptions(defaultIcons);
    });

    it.each(Object.entries(files))('matches the images of the installed leaflet package (%s)', (key, file) => {
        const expected = 'data:image/png;base64,' + readFileSync(path.join(imagesDir, file)).toString('base64');

        expect(defaultIcons[key] === expected, 'Run "npm run build:leaflet-icons" to regenerate js/leaflet/defaultIcons.js').toBe(true);
    });

    it('configures the default marker icon', () => {
        expect(leaflet.marker([0, 0]).options.icon.createIcon().getAttribute('src')).toBe(defaultIcons.iconUrl);
        expect(new leaflet.Icon.Default().createShadow().getAttribute('src')).toBe(defaultIcons.shadowUrl);
    });

    it('allows overriding the images', () => {
        leaflet.Icon.Default.mergeOptions({ iconUrl: 'custom.png' });

        expect(new leaflet.Icon.Default().createIcon().getAttribute('src')).toBe('custom.png');
    });
});
