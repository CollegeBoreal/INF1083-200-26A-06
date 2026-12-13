import { Component, inject, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
 selector: 'Home',
 imports: [NativeScriptCommonModule, NativeScriptFormsModule, ReactiveFormsModule],
 schemas: [NO_ERRORS_SCHEMA],
 templateUrl: './home.component.html',
 styleUrls: ['./home.css']
})
export class HomeComponent {
 signUpForm = inject(FormBuilder).group({
   email: ['', Validators.required],
   username: ['', Validators.required]
 });
 message = signal('');
 onButtonTap() {
   if (this.signUpForm.invalid) {
     this.message.set('Les deux champs sont obligatoires.');
     return;
   }
   console.log(JSON.stringify(this.signUpForm.value));
   this.message.set('Valeurs envoyées à la console.');
 }
}