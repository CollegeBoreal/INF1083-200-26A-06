
import { Component, OnInit, NO_ERRORS_SCHEMA } from '@angular/core';

import {
  NativeScriptCommonModule,
  NativeScriptRouterModule,
  NativeScriptFormsModule
} from '@nativescript/angular';

import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';

@Component({
  selector: 'Home',
  standalone: true,
  templateUrl: './home.component.html',
  imports: [
    NativeScriptCommonModule,
    NativeScriptRouterModule,
    NativeScriptFormsModule,
    ReactiveFormsModule
  ],
  schemas: [NO_ERRORS_SCHEMA]
})
export class HomeComponent implements OnInit {

  signUpForm!: FormGroup;

  message = '';
  messageClass = '';

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.signUpForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      username: ['', Validators.required]
    });
  }

  onButtonTap(): void {
    if (this.signUpForm.valid) {
      console.log(JSON.stringify(this.signUpForm.value));

      this.message = 'Inscription réussie !';
      this.messageClass = 'success';
    } else {
      this.signUpForm.markAllAsTouched();

      this.message = 'Veuillez saisir un email valide et un nom utilisateur.';
      this.messageClass = 'error';
    }
  }

  onReset(): void {
    this.signUpForm.reset({
      email: '',
      username: ''
    });

    this.message = '';
    this.messageClass = '';

    console.log('Formulaire réinitialisé.');
  }
}
