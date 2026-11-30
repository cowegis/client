/**
 * Loaders for webpack based builds, kept for backwards compatibility.
 *
 * This is the only module of the Font Awesome module using webpack specific syntax. The specifiers match the package
 * exports ("./*": "./*.js"). webpackInclude limits webpack's context modules to the icon files, otherwise type
 * definitions and index files would be bundled as well.
 *
 * @deprecated Use the generated loaders of `@cowegis/client/fontawesome` instead, e.g. `fontawesome/solid`.
 */

/**
 * Converts an icon name to the name of the module, e.g. house-chimney to faHouseChimney.
 *
 * @param {string} name
 *
 * @returns {string}
 */
function determineIconModuleName(name) {
    const camelCased = name.replace(/([-][a-z])/g, (group) => group.toUpperCase().replace('-', ''));

    return 'fa' + camelCased.charAt(0).toUpperCase() + camelCased.slice(1);
}

export default {
    solid: (iconName) => {
        const moduleName = determineIconModuleName(iconName);

        return import(
            /* webpackInclude: /\/fa[A-Z][A-Za-z0-9]*\.js$/ */
            `@fortawesome/free-solid-svg-icons/${moduleName}`
        ).then((module) => ({ default: module[moduleName] }));
    },
    regular: (iconName) => {
        const moduleName = determineIconModuleName(iconName);

        return import(
            /* webpackInclude: /\/fa[A-Z][A-Za-z0-9]*\.js$/ */
            `@fortawesome/free-regular-svg-icons/${moduleName}`
        ).then((module) => ({ default: module[moduleName] }));
    },
    brands: (iconName) => {
        const moduleName = determineIconModuleName(iconName);

        return import(
            /* webpackInclude: /\/fa[A-Z][A-Za-z0-9]*\.js$/ */
            `@fortawesome/free-brands-svg-icons/${moduleName}`
        ).then((module) => ({ default: module[moduleName] }));
    },
};
