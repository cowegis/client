import { Util } from 'leaflet';

import FontAwesomeIcon from './FontAwesomeIcon';
import createIconResolver from './createIconResolver';

const attribution = '<a href="https://fontawesome.com/" target="_blank" rel="nofollow noopener" title="Font Awesome Free Icons by Fonticons Inc.">Font Awesome</a>';

/**
 * Creates the icon type factory for Font Awesome icons.
 *
 * @param {object} options
 * @param {object[]} [options.icons] Static icon definitions.
 * @param {object} [options.loaders] Lazy loaders per icon set, see createIconResolver.
 *
 * @returns {function(object, object, HTMLElement): FontAwesomeIcon}
 */
export default function fontAwesomeIconType({ icons, loaders } = {}) {
    const resolveIcon = createIconResolver({ icons, loaders });

    return function (config, properties, element) {
        const options = Util.extend({}, config.options);

        if (properties['marker-color']) {
            options.bgColor = properties['marker-color'];
        }

        if (properties['marker-symbol']) {
            options.icon = properties['marker-symbol'];
        }

        if (properties['symbol-color']) {
            options.color = properties['symbol-color'];
        }

        element.addEventListener('cowegis:ready', function () {
            element.map.attributionControl.addAttribution(attribution);
        });

        return new FontAwesomeIcon(options, resolveIcon);
    };
}
