import { describe, expect, it } from 'vitest';

import webpackLoaders from '../../../fontawesome/webpack';

describe('webpack loaders', () => {
    it('loads icons by name', async () => {
        const module = await webpackLoaders.solid('house');

        expect(module.default.iconName).toBe('house');
    });

    it('loads aliases', async () => {
        const module = await webpackLoaders.solid('home');

        expect(module.default.iconName).toBe('house');
    });

    it('loads other sets', async () => {
        const module = await webpackLoaders.brands('github');

        expect(module.default.prefix).toBe('fab');
    });
});
