import brands from '../fontawesome/brands';
import fontAwesomeIconType from '../fontawesome/fontAwesomeIconType';
import regular from '../fontawesome/regular';
import solid from '../fontawesome/solid';

import { controlTypes, iconTypes, layerTypes, mapFactory } from './core';

iconTypes.register('fontAwesome', fontAwesomeIconType({ loaders: { solid, regular, brands } }));

export { controlTypes, iconTypes, layerTypes, mapFactory };
