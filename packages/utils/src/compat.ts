import * as core from './index.js';
import * as browser from './browser.js';
import * as composables from './vue.js';
/** Compatibility object for migrating existing default imports. New code should use named exports. */
export default {
  ...core,
  ...browser,
  ...composables,
  downloadIamge: browser.downloadFile,
  usePoolingReq: composables.usePolling,
  resizeWindow: composables.useWindowSize,
};
