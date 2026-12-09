import { NativeScriptConfig } from '@nativescript/core';

export default {
  id: 'org.nativescript.b300147253',
  appPath: 'src',
  appResourcesPath: 'App_Resources',
  android: {
    v8Flags: '--expose_gc',
    markingMode: 'none'
  }
} as NativeScriptConfig;