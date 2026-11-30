import { describe, expect, it, vi } from 'vitest';

import FontAwesomeIcon from '../../../js/icon/FontAwesomeIcon';

describe('legacy FontAwesomeIcon', () => {
    it('renders icons through the webpack loaders by default', async () => {
        const div = new FontAwesomeIcon({ icon: 'house', iconSet: 'solid' }).createIcon();

        await vi.waitFor(() => expect(div.querySelector('svg.cowegis-marker-icon')).not.toBeNull());

        expect(div.querySelector('svg.cowegis-marker-icon').getAttribute('data-icon')).toBe('house');
    });

    it('reports unknown icons', async () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => {});

        new FontAwesomeIcon({ icon: 'does-not-exist', iconSet: 'solid' }).createIcon();

        await vi.waitFor(() => expect(error).toHaveBeenCalledWith(
            'Could not resolve Font Awesome icon "does-not-exist" in icon set "solid"'
        ));
    });
});
