 
import { Component } from '@angular/core';

import {
  NativeScriptCommonModule,
  NativeScriptFormsModule
} from '@nativescript/angular';

@Component({
  selector: 'ns-person',
  standalone: true,
  imports: [
    NativeScriptCommonModule,
    NativeScriptFormsModule
  ],
  templateUrl: './person.component.html'
})
export class PersonComponent {

  email: string = '';
  username: string = '';

  onButtonTap(): void {

    if (!this.email.trim() || !this.username.trim()) {
      console.log('Veuillez remplir tous les champs.');
      return;
    }

    console.log('Inscription reussie :', {
      email: this.email,
      username: this.username
    });

    this.email = '';
    this.username = '';
  }
}
