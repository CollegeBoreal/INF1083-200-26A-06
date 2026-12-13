import { platformNativeScript, provideNativeScriptNgZone, runNativeScriptAngularApp } from '@nativescript/angular';

import { AppModule } from './app/app.module';

// Angular 22 fonctionne par défaut sans Zone.js et avec des composants OnPush. Cette app est écrite pour
// la détection par Zone.js (zone.run après chaque chargement) : on garde la zone fournie par NativeScript.
// Voir aussi changeDetection: ChangeDetectionStrategy.Eager sur chaque composant (test : tests/detection-changements.test.cjs).
runNativeScriptAngularApp({
  appModuleBootstrap: () => platformNativeScript().bootstrapModule(AppModule, { applicationProviders: [provideNativeScriptNgZone()] }),
});
