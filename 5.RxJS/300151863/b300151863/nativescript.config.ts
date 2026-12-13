import { NativeScriptConfig } from '@nativescript/core';

export default {
  id: 'org.tutorat.inf1083m5',
  appPath: 'src',
  appResourcesPath: 'App_Resources',
  android: {
    v8Flags: '--expose_gc',
    markingMode: 'none'
  }
} as NativeScriptConfig;