import {
  bootstrapApplication,
  provideNativeScriptRouter,
  provideNativeScriptNgZone,
  runNativeScriptAngularApp,
} from '@nativescript/angular';
import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';

runNativeScriptAngularApp({
  appModuleBootstrap: () => bootstrapApplication(AppComponent, {
    providers: [
      provideNativeScriptRouter(routes),
      provideNativeScriptNgZone(),
    ],
  }),
});
