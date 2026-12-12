import { Component, NO_ERRORS_SCHEMA, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';

@Component({
  selector: 'Home',
  standalone: true,
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  imports: [NativeScriptCommonModule, NativeScriptFormsModule, ReactiveFormsModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class HomeComponent implements OnInit {
  signUpForm!: FormGroup;
  submitted = false;
  confirmationMessage = '';

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit(): void {
    this.signUpForm = this.formBuilder.group({
      email: ['', Validators.required],
      username: ['', Validators.required],
    });
  }

  isFieldInvalid(field: 'email' | 'username'): boolean {
    const control = this.signUpForm.get(field);
    return !!control && control.invalid && (control.touched || this.submitted);
  }

  onButtonTap(): void {
    this.submitted = true;
    this.confirmationMessage = '';
    this.signUpForm.markAllAsTouched();

    if (this.signUpForm.invalid) {
      return;
    }

    console.log(JSON.stringify(this.signUpForm.value));
    this.confirmationMessage = 'Les données ont été affichées dans la console.';
  }
}
