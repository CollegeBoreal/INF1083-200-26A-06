import { Component, NO_ERRORS_SCHEMA, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  NativeScriptCommonModule,
  NativeScriptFormsModule,
  NativeScriptRouterModule,
} from '@nativescript/angular';

@Component({
  selector: 'Home',
  templateUrl: './home.component.html',
  imports: [
    NativeScriptCommonModule,
    NativeScriptRouterModule,
    NativeScriptFormsModule,   // relie les TextField de NativeScript aux formulaires Angular
    ReactiveFormsModule,       // active [formGroup] et formControlName
  ],
  schemas: [NO_ERRORS_SCHEMA],
})
export class HomeComponent implements OnInit {

  signUpForm: FormGroup;
  message = '';

  constructor(private formBuilder: FormBuilder) {
    // FormBuilder est injecté par Angular
  }

  ngOnInit(): void {
    // Création du formulaire réactif et de ses règles de validation
    this.signUpForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      username: ['', [Validators.required, Validators.minLength(3)]],
      equipe: [''],
    });
  }

  // Raccourcis utilisés dans le HTML pour afficher les erreurs
  get email() { return this.signUpForm.get('email'); }
  get username() { return this.signUpForm.get('username'); }

  onButtonTap() {
    if (this.signUpForm.invalid) {
      this.message = '❌ Formulaire invalide';
      console.log('Formulaire invalide : ' + JSON.stringify(this.signUpForm.value));
      return;
    }

    // Résultat demandé : afficher le courriel et l'utilisateur dans la console
    console.log(JSON.stringify(this.signUpForm.value));

    const v = this.signUpForm.value;
    this.message = '✅ Bienvenue ' + v.username + ' (' + v.email + ')';
  }

  onReset() {
    this.signUpForm.reset({ email: '', username: '', equipe: '' });
    this.message = '';
    console.log('Formulaire réinitialisé');
  }
}
