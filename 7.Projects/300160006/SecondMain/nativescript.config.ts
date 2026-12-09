import { NativeScriptConfig } from '@nativescript/core';

export default {
  id: process.env.SECONDMAIN_API_URL ? 'org.nativescript.SecondMain.connected'
    : process.env.SECONDMAIN_SUPABASE_URL ? 'org.nativescript.SecondMain.supabase'
    : 'org.nativescript.SecondMain',
  appPath: 'src',
  appResourcesPath: 'App_Resources',
  android: {
    v8Flags: '--expose_gc',
    markingMode: 'none'
  }
} as NativeScriptConfig;
