import js from '@eslint/js';
import { createNodeResolver, flatConfigs as importX } from 'eslint-plugin-import-x';
import globals from 'globals';

export default [
    {
        ignores: [
            'fontawesome/icons/',
            'fontawesome/solid.js',
            'fontawesome/regular.js',
            'fontawesome/brands.js',
        ],
    },
    {
        files: ['js/**/*.js', 'fontawesome/**/*.js'],
    },
    js.configs.recommended,
    importX.recommended,
    {
        files: ['js/**/*.js', 'fontawesome/**/*.js'],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: 'module',
            globals: {
                ...globals.browser,
                // Used for webpack asset modules in js/leaflet/index.js
                require: 'readonly',
            },
        },
        rules: {
            'quotes': [2, 'single', {avoidEscape: true}],
            'no-unused-vars': ['error', {args: 'none'}],
            'import-x/named': 'error',
            'import-x/no-unresolved': 'error',
            'import-x/order': ['error', {
                groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index', 'object', 'type'],
                'newlines-between': 'always',
                alphabetize: {
                    order: 'asc'
                }
            }],
        },
        settings: {
            'import-x/extensions': ['.js'],
            'import-x/resolver-next': [createNodeResolver()],
            'import-x/ignore': ['\\.png$', '\\.jpg$'],
        },
    },
    {
        files: ['fontawesome/**/*.js'],
        ignores: ['fontawesome/webpack.js'],
        rules: {
            'no-restricted-imports': ['error', {
                patterns: [{
                    group: ['../js/**', '!../js/icon', '!../js/icon/SvgIcon'],
                    message: 'fontawesome/ may only use the public API of the core (SvgIcon).',
                }],
            }],
        },
    },
    {
        files: ['js/**/*.js'],
        ignores: ['js/bundle.js', 'js/icon/FontAwesomeIcon.js', 'js/icon/fontAwesomeIconFactory.js'],
        rules: {
            'no-restricted-imports': ['error', {
                patterns: [{
                    group: ['**/fontawesome', '**/fontawesome/**'],
                    message: 'The core must not depend on fontawesome/.',
                }],
            }],
        },
    },
    {
        files: ['scripts/**/*.mjs'],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: 'module',
            globals: globals.node,
        },
    },
];
