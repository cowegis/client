import fontAwesomeIconType from '../../fontawesome/fontAwesomeIconType';
import webpackLoaders from '../../fontawesome/webpack';

/**
 * Icon type factory for Font Awesome icons using webpack context modules.
 *
 * @deprecated Use `fontAwesomeIconType` of `@cowegis/client/fontawesome` instead.
 */
export default fontAwesomeIconType({ loaders: webpackLoaders });
