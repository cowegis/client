import { describe, expect, it } from 'vitest';

import { iconTypes } from '../../js/core';

describe('js/core', () => {
    it('does not register the fontAwesome icon type', async () => {
        await expect(iconTypes.get('fontAwesome')).rejects.toMatch('fontAwesome');
    });

    it('registers the other icon types', async () => {
        await expect(iconTypes.get('svg')).resolves.toBeTypeOf('function');
    });
});
