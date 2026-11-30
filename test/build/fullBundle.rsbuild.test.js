// @vitest-environment happy-dom
// Each bundle defines the cowegis-map custom element, so every bundler needs its own test file and window.
import { defineFullBundleTests } from './fullBundle.js';

defineFullBundleTests('rsbuild');
