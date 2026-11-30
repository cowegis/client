import { tmpdir } from 'node:os';

import { defineConfig } from 'vitest/config';

// The runtime tests import bundles built into the system temp directory.
const tempDir = tmpdir();
const escapedTempDir = tempDir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default defineConfig({
    // Lets Vitest resolve the built entry files outside the project root.
    server: { fs: { allow: ['.', tempDir] } },
    test: {
        environment: 'node',
        include: ['test/build/**/*.test.js'],
        testTimeout: 300000,
        // Loads the built bundles natively instead of transforming them, so their runtime chunk loading
        // (Rsbuild computes chunk URLs at runtime) behaves like in a real module loader.
        server: { deps: { external: [new RegExp(`^${escapedTempDir}/`)] } },
    },
});
