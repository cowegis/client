import createIconResolver from '../../../fontawesome/createIconResolver.js';
import solid from '../../../fontawesome/solid.js';

// Assigning to window keeps application builds from tree-shaking the lazy list.
window.cowegisResolveIcon = createIconResolver({ loaders: { solid } });
