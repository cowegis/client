import { faHouse } from '@fortawesome/free-solid-svg-icons';
import { describe, expect, it, vi } from 'vitest';

import createIconResolver from '../../../fontawesome/createIconResolver';

describe('createIconResolver', () => {
    it('resolves static icons by name and alias', async () => {
        const resolve = createIconResolver({ icons: [faHouse] });

        await expect(resolve('solid', 'house')).resolves.toBe(faHouse);
        await expect(resolve('solid', 'home')).resolves.toBe(faHouse);
    });

    it('respects the icon set prefix', async () => {
        const resolve = createIconResolver({ icons: [faHouse] });

        await expect(resolve('regular', 'house')).rejects.toThrow();
    });

    it('prefers static icons over loaders', async () => {
        const loader = vi.fn(() => Promise.resolve({ default: faHouse }));
        const resolve = createIconResolver({ icons: [faHouse], loaders: { solid: { house: loader } } });

        await expect(resolve('solid', 'house')).resolves.toBe(faHouse);
        expect(loader).not.toHaveBeenCalled();
    });

    it('loads from a map loader', async () => {
        const resolve = createIconResolver({
            loaders: { solid: { house: () => Promise.resolve({ default: faHouse }) } },
        });

        await expect(resolve('solid', 'house')).resolves.toBe(faHouse);
    });

    it('loads from a function loader', async () => {
        const loader = vi.fn(() => Promise.resolve({ default: faHouse }));
        const resolve = createIconResolver({ loaders: { solid: loader } });

        await expect(resolve('solid', 'house')).resolves.toBe(faHouse);
        expect(loader).toHaveBeenCalledWith('house');
    });

    it('loads each icon once', async () => {
        const loader = vi.fn(() => Promise.resolve({ default: faHouse }));
        const resolve = createIconResolver({ loaders: { solid: loader } });

        await Promise.all([resolve('solid', 'house'), resolve('solid', 'house'), resolve('solid', 'house')]);

        expect(loader).toHaveBeenCalledTimes(1);
    });

    it('does not cache failures', async () => {
        const loader = vi.fn()
            .mockRejectedValueOnce(new Error('network'))
            .mockResolvedValueOnce({ default: faHouse });
        const resolve = createIconResolver({ loaders: { solid: loader } });

        await expect(resolve('solid', 'house')).rejects.toThrow('network');
        await expect(resolve('solid', 'house')).resolves.toBe(faHouse);
    });

    it('rejects unknown icons and sets', async () => {
        const resolve = createIconResolver({ loaders: { solid: {} } });

        await expect(resolve('solid', 'nope')).rejects.toThrow(
            'Could not resolve Font Awesome icon "nope" in icon set "solid"',
        );
        await expect(resolve('unknown', 'house')).rejects.toThrow(
            'Could not resolve Font Awesome icon "house" in icon set "unknown"',
        );
    });

    it('ignores inherited properties', async () => {
        const resolve = createIconResolver({ loaders: { solid: {} } });

        await expect(resolve('solid', 'toString')).rejects.toThrow(
            'Could not resolve Font Awesome icon "toString" in icon set "solid"',
        );
    });
});
