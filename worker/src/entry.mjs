// Entry point for wrangler. The Workers runtime accepts only handlers and classes as exports of the main module:
// a single exported text or number stops the Worker from starting. What the tests need stays in index.mjs.
export {default} from './index.mjs';
