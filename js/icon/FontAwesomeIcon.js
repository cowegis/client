import BaseFontAwesomeIcon from '../../fontawesome/FontAwesomeIcon';
import createIconResolver from '../../fontawesome/createIconResolver';
import webpackLoaders from '../../fontawesome/webpack';

const defaultResolver = createIconResolver({ loaders: webpackLoaders });

/**
 * Font Awesome icon resolving icons through webpack context modules if no resolver is given.
 *
 * @deprecated Use `FontAwesomeIcon` of `@cowegis/client/fontawesome` instead.
 */
export default BaseFontAwesomeIcon.extend({
    initialize: function (options, resolveIcon) {
        BaseFontAwesomeIcon.prototype.initialize.call(
            this,
            options,
            resolveIcon || defaultResolver,
        );
    },
});
