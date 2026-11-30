export const ICON_SET_PREFIXES = { solid: 'fas', regular: 'far', brands: 'fab' };

const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

/**
 * Creates a function resolving Font Awesome icon definitions by icon set and icon name.
 *
 * Static icons take precedence over loaders. Loaded icons are cached, failures are not.
 *
 * @param {object} options
 * @param {object[]} [options.icons] Static icon definitions.
 * @param {object} [options.loaders] Per icon set either a map of name to loader or a loader function.
 *
 * @returns {function(string, string): Promise<object>}
 */
export default function createIconResolver({ icons = [], loaders = {} } = {}) {
    const staticIcons = new Map();
    const cache = new Map();

    icons.forEach((definition) => {
        const { prefix, iconName, icon } = definition;
        const aliases = (icon[2] || []).filter((alias) => typeof alias === 'string');

        [iconName, ...aliases].forEach((name) => staticIcons.set(`${prefix}:${name}`, definition));
    });

    const failure = (iconSet, iconName, cause) => new Error(
        `Could not resolve Font Awesome icon "${iconName}" in icon set "${iconSet}"`,
        { cause },
    );

    return (iconSet, iconName) => {
        const key = `${iconSet}:${iconName}`;
        const prefix = has(ICON_SET_PREFIXES, iconSet) ? ICON_SET_PREFIXES[iconSet] : iconSet;
        const definition = staticIcons.get(`${prefix}:${iconName}`);

        if (definition) {
            return Promise.resolve(definition);
        }

        if (cache.has(key)) {
            return cache.get(key);
        }

        const loader = has(loaders, iconSet) ? loaders[iconSet] : null;
        let load = null;

        if (typeof loader === 'function') {
            load = () => loader(iconName);
        } else if (loader && has(loader, iconName) && typeof loader[iconName] === 'function') {
            load = loader[iconName];
        }

        if (!load) {
            return Promise.reject(failure(iconSet, iconName));
        }

        const promise = Promise.resolve()
            .then(load)
            .then((module) => {
                if (!module?.default?.icon) {
                    throw new Error('Loader did not return an icon definition');
                }

                return module.default;
            })
            .catch((error) => {
                cache.delete(key);
                throw failure(iconSet, iconName, error);
            });

        cache.set(key, promise);

        return promise;
    };
}
