import { icon } from '@fortawesome/fontawesome-svg-core';

import SvgIcon from '../js/icon/SvgIcon';

export default SvgIcon.extend({
    options: {
        attribution: '<a href="https://fontawesome.com" title="Font Awesome Free by © Fonticons, Inc.">Font Awesome Free</a>',
        iconSet: 'solid',
        icon: 'circle'
    },

    /**
     * @param {object} options
     * @param {function(string, string): Promise<object>} resolveIcon Resolves an icon definition by icon set and name.
     */
    initialize: function (options, resolveIcon) {
        this._resolveIcon = resolveIcon;

        SvgIcon.prototype.initialize.call(this, options);
    },

    _createSymbol: function (container, options) {
        this._resolveIcon(options.iconSet, options.icon).then(function (definition) {
            const node = icon(definition).node[0];

            node.classList.add('cowegis-marker-icon');
            node.setAttribute('width', Math.floor(options.iconSize[0] / 2));
            node.style.color = options.color;

            container.appendChild(node);
        }).catch(function (error) {
            console.error(error.message);
        });
    }
});
