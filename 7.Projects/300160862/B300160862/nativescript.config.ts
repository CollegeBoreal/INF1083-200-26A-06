import { NativeScriptConfig } from '@nativescript/core';

export default {
  id: 'org.nativescript.recetteexpress.b300160862',
  appPath: 'app',
  appResourcesPath: 'App_Resources',
  android: {
    v8Flags: '--expose_gc',
    markingMode: 'none'
  }
} as NativeScriptConfig;