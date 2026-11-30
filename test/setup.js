import { afterEach } from 'vitest';

afterEach(() => {
    // Not available in tests running in the node environment
    if (typeof document !== 'undefined') {
        document.body.innerHTML = '';
    }
});
