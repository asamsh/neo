import { createDiscreteApi } from 'naive-ui';

const naiveUI = createDiscreteApi([
  'message',
  'dialog',
  // 'notification',
  // 'loadingBar'
],
  {
    message: {
      zIndex: 9999
    },
    dialog: {
      zIndex: 9999
    }
  } as Parameters<typeof createDiscreteApi>[1] & {
    message?: { zIndex?: number }
    dialog?: { zIndex?: number }
  }
);
export default naiveUI;