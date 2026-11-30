import { faHouse } from '@fortawesome/free-solid-svg-icons';
import { describe, expect, it, vi } from 'vitest';

import fontAwesomeIconType from '../../../fontawesome/fontAwesomeIconType';
import { createElement } from '../../helpers';

describe('fontAwesomeIconType', () => {
    it('maps simplestyle properties to icon options', () => {
        const properties = { 'marker-color': '#123456', 'marker-symbol': 'house', 'symbol-color': '#abcdef' };

        const icon = fontAwesomeIconType({ icons: [faHouse] })({ options: {} }, properties, createElement());

        expect(icon.options).toMatchObject({ bgColor: '#123456', icon: 'house', color: '#abcdef' });
    });

    it('adds the font awesome attribution once the map is ready', () => {
        const element = createElement();
        fontAwesomeIconType({ icons: [faHouse] })({ options: {} }, {}, element);

        element.dispatchEvent(new CustomEvent('cowegis:ready'));

        // _attributions is Leaflet internal API.
        expect(Object.keys(element.map.attributionControl._attributions).join()).toContain('fontawesome.com');
    });

    it('uses the given icons', async () => {
        const icon = fontAwesomeIconType({ icons: [faHouse] })({ options: { icon: 'house' } }, {}, createElement());
        const div = icon.createIcon();

        await vi.waitFor(() => expect(div.querySelector('svg.cowegis-marker-icon')).not.toBeNull());

        expect(div.querySelector('svg.cowegis-marker-icon').getAttribute('data-icon')).toBe('house');
    });
});
