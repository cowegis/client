// @vitest-environment node
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import * as solidPackage from '@fortawesome/free-solid-svg-icons';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { DEFAULT_SETS, generate } from '../../../scripts/build-fontawesome.mjs';

describe('fontawesome generator', () => {
    let outDir;

    const load = (file) => import(pathToFileURL(path.join(outDir, file)).href);

    beforeEach(async () => {
        outDir = await fs.mkdtemp(path.join(os.tmpdir(), 'cowegis-fa-'));
    });

    afterEach(async () => {
        await fs.rm(outDir, { recursive: true, force: true });
    });

    it('writes one module per icon with its definition', async () => {
        await generate({ outDir, sets: { solid: DEFAULT_SETS.solid } });

        const module = await load('icons/solid/house.js');

        expect(module.default).toEqual({ prefix: 'fas', iconName: 'house', icon: solidPackage.faHouse.icon });
    });

    it('does not write files for aliases', async () => {
        await generate({ outDir, sets: { solid: DEFAULT_SETS.solid } });

        await expect(fs.access(path.join(outDir, 'icons/solid/home.js'))).rejects.toThrow();
    });

    it('lists canonical names and aliases', async () => {
        await generate({ outDir, sets: { solid: DEFAULT_SETS.solid } });

        const list = (await load('solid.js')).default;

        expect(Object.keys(list)).toEqual(expect.arrayContaining(['house', 'home', '0']));
        expect((await list.home()).default.iconName).toBe('house');
    });

    it('writes each icon exactly once', async () => {
        const summary = await generate({ outDir, sets: { solid: DEFAULT_SETS.solid } });

        const names = new Set(
            Object.values(solidPackage).filter((value) => value?.iconName).map((value) => value.iconName)
        );
        const files = await fs.readdir(path.join(outDir, 'icons/solid'));

        expect(files).toHaveLength(names.size);
        expect(summary.solid.icons).toBe(names.size);
    });

    it('removes stale icons', async () => {
        await fs.mkdir(path.join(outDir, 'icons/solid'), { recursive: true });
        await fs.writeFile(path.join(outDir, 'icons/solid/stale.js'), 'export default {};');

        await generate({ outDir, sets: { solid: DEFAULT_SETS.solid } });

        await expect(fs.access(path.join(outDir, 'icons/solid/stale.js'))).rejects.toThrow();
    });
});
