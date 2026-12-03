import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { NativeScriptCommonModule } from '@nativescript/angular'
import { AssistantComponent } from './assistant.component'

// Écran de l'assistant, partagé par les onglets Accueil et Mon profil
@NgModule({
  imports: [NativeScriptCommonModule],
  declarations: [AssistantComponent],
  exports: [AssistantComponent],
  schemas: [NO_ERRORS_SCHEMA],
})
export class AssistantModule {}
