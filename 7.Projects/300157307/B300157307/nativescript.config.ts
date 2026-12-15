import { NativeScriptConfig } from '@nativescript/core';

export default {
  id: 'ca.boreal.chemvital.b300157307',
  appPath: 'src',
  appResourcesPath: 'App_Resources',
  android: {
    v8Flags: '--expose_gc',
    markingMode: 'none'
  }
} as NativeScriptConfig;
