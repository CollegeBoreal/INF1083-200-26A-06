 
import { Component, NO_ERRORS_SCHEMA } from '@angular/core';
import {
  NativeScriptCommonModule,
  NativeScriptFormsModule
} from '@nativescript/angular';

interface Student {
  nom: string;
  prenom: string;
  email: string;
  programme: string;
}

@Component({
  selector: 'ns-app',
  standalone: true,
  imports: [
    NativeScriptCommonModule,
    NativeScriptFormsModule
  ],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <Frame>
      <Page>
        <ActionBar title="Student Manager"></ActionBar>

        <TabView [selectedIndex]="0">

          <StackLayout *tabItem="{title: 'Accueil'}" class="p-4">
            <Label
              text="Bienvenue dans Student Manager"
              class="h2 text-center">
            </Label>

            <Label
              text="Votre application de gestion des étudiants"
              class="text-center m-t-4">
            </Label>

            <Label
              [text]="'Nombre total d’étudiants : ' + students.length"
              class="h3 text-center m-t-4">
            </Label>
          </StackLayout>

          <StackLayout *tabItem="{title: 'Etudiants'}" class="p-4">
            <Label
              text="Liste des étudiants"
              class="h2 text-center">
            </Label>

            <StackLayout
              *ngFor="let student of students"
              class="m-t-3">

              <Label
                [text]="student.nom + ' ' + student.prenom"
                class="h3">
              </Label>

              <Label [text]="student.email"></Label>
              <Label [text]="student.programme"></Label>
            </StackLayout>

            <Label
              *ngIf="students.length === 0"
              text="Aucun étudiant enregistré."
              class="text-center m-t-4">
            </Label>
          </StackLayout>

          <StackLayout *tabItem="{title: 'Ajouter'}" class="p-4">
            <Label
              text="Ajouter un étudiant"
              class="h2 text-center">
            </Label>

            <TextField
              hint="Nom"
              [(ngModel)]="newStudent.nom"
              class="m-t-3">
            </TextField>

            <TextField
              hint="Prénom"
              [(ngModel)]="newStudent.prenom">
            </TextField>

            <TextField
              hint="Adresse e-mail"
              keyboardType="email"
              [(ngModel)]="newStudent.email">
            </TextField>

            <TextField
              hint="Programme d'études"
              [(ngModel)]="newStudent.programme">
            </TextField>

            <Button
              text="Enregistrer"
              class="btn btn-primary m-t-4"
              (tap)="addStudent()">
            </Button>

            <Label
              [text]="message"
              class="text-center m-t-3">
            </Label>
          </StackLayout>

        </TabView>
      </Page>
    </Frame>
  `
})
export class AppComponent {

  students: Student[] = [];

  newStudent: Student = {
    nom: '',
    prenom: '',
    email: '',
    programme: ''
  };

  message = '';

  addStudent(): void {

    const { nom, prenom, email, programme } = this.newStudent;

    if (!nom.trim() || !prenom.trim() ||
        !email.trim() || !programme.trim()) {
      this.message = 'Veuillez remplir tous les champs.';
      return;
    }

    const emailValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!emailValide) {
      this.message = 'Veuillez entrer une adresse e-mail valide.';
      return;
    }

    this.students.push({
      nom: nom.trim(),
      prenom: prenom.trim(),
      email: email.trim(),
      programme: programme.trim()
    });

    this.newStudent = {
      nom: '',
      prenom: '',
      email: '',
      programme: ''
    };

    this.message = 'Étudiant ajouté avec succès !';
  }
}

