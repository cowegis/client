import { describe, expect, it, vi } from 'vitest';

import { iconTypes } from '../../js/bundle';
import { createElement } from '../helpers';

describe('fontAwesome icon type of js/bundle', () => {
    it.each([
        ['house', 'solid', 'house'],
        ['home', 'solid', 'house'],
        ['github', 'brands', 'github'],
    ])('renders %s from set %s', async (name, iconSet, expected) => {
        const factory = await iconTypes.get('fontAwesome');
        const icon = factory({ options: { icon: name, iconSet } }, {}, createElement());

        const div = icon.createIcon();

        await vi.waitFor(() => {
            expect(div.querySelector('svg.cowegis-marker-icon').getAttribute('data-icon')).toBe(expected);
        });
    });
});
