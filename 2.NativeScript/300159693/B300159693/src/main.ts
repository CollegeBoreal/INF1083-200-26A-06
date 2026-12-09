
import {
  bootstrapApplication,
  runNativeScriptAngularApp
} from '@nativescript/angular';

import { AppComponent } from './app/app.component';

runNativeScriptAngularApp({
  appModuleBootstrap: () => bootstrapApplication(AppComponent)
});
