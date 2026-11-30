import { faHouse } from '@fortawesome/free-solid-svg-icons';
import { describe, expect, it, vi } from 'vitest';

import createIconResolver from '../../../fontawesome/createIconResolver';
import FontAwesomeIcon from '../../../fontawesome/FontAwesomeIcon';

const resolver = createIconResolver({ icons: [faHouse] });

describe('FontAwesomeIcon', () => {
    it('renders the configured icon into the pin', async () => {
        const div = new FontAwesomeIcon({ icon: 'house', iconSet: 'solid', color: '#ff0000' }, resolver).createIcon();

        await vi.waitFor(() => expect(div.querySelector('svg.cowegis-marker-icon')).not.toBeNull());

        const symbol = div.querySelector('svg.cowegis-marker-icon');
        expect(symbol.getAttribute('data-icon')).toBe('house');
        expect(symbol.getAttribute('width')).toBe('13');
        expect(symbol.style.color).toBe('#ff0000');
    });

    it('renders aliases with the canonical icon', async () => {
        const div = new FontAwesomeIcon({ icon: 'home', iconSet: 'solid' }, resolver).createIcon();

        await vi.waitFor(() => expect(div.querySelector('svg.cowegis-marker-icon')).not.toBeNull());

        expect(div.querySelector('svg.cowegis-marker-icon').getAttribute('data-icon')).toBe('house');
    });

    it('reports unknown icons', async () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => {});

        new FontAwesomeIcon({ icon: 'does-not-exist', iconSet: 'solid' }, resolver).createIcon();

        await vi.waitFor(() => expect(error).toHaveBeenCalledWith(
            'Could not resolve Font Awesome icon "does-not-exist" in icon set "solid"'
        ));
    });
});
