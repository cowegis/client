import { realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';

import { defineConfig } from 'vitest/config';

// The runtime tests import bundles built into the system temp directory.
// The real path can differ from tmpdir() (e.g. /var vs. /private/var on macOS), so both are matched.
const tempDir = tmpdir();
const tempDirs = [...new Set([tempDir, realpathSync(tempDir)])];
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const externalPattern = new RegExp(`^(?:${tempDirs.map(escapeRegExp).join('|')})/`);

export default defineConfig({
    // Lets Vitest resolve the built entry files outside the project root.
    server: { fs: { allow: ['.', ...tempDirs] } },
    test: {
        environment: 'node',
        include: ['test/build/**/*.test.js'],
        testTimeout: 300000,
        // The complete bundles are built in beforeAll hooks, which take longer than the default 10s on CI runners.
        hookTimeout: 300000,
        // Loads the built bundles natively instead of transforming them, so their runtime chunk loading
        // (Rsbuild computes chunk URLs at runtime) behaves like in a real module loader.
        server: { deps: { external: [externalPattern] } },
    },
});
