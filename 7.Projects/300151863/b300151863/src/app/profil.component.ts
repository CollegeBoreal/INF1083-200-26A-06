import { Component, inject, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Navigation } from './menu.component';


@Component({
  selector:'Profil', schemas:[NO_ERRORS_SCHEMA],
  imports:[NativeScriptCommonModule, NativeScriptFormsModule, ReactiveFormsModule],
  template:`<ScrollView><StackLayout class="page">
<Label text="Mon profil" class="title"></Label>
<StackLayout class="card">
 <Label [text]="initiales()" class="avatar" horizontalAlignment="center"></Label>
 <Label [text]="nom()" textWrap="true" textAlignment="center" fontSize="19" fontWeight="bold" marginTop="6"></Label>
 @if(!edition()){
  <Label [text]="carnet.profil().courriel || 'Personnalisez votre accueil'" textWrap="true" textAlignment="center" class="muted" marginTop="5"></Label>
  <Label [text]="carnet.profil().residence" textAlignment="center" textWrap="true" class="muted"></Label>
  <GridLayout columns="*,*" marginTop="14" height="64">
   <StackLayout (tap)="ouvrir('favoris')">
    <Label [text]="carnet.favoris().length" class="stat"></Label>
    <Label text="Favoris" textAlignment="center"></Label>
   </StackLayout>
   <StackLayout col="1" (tap)="ouvrir('voyages')">
    <Label [text]="carnet.voyages().length" class="stat"></Label>
    <Label text="Voyages" textAlignment="center"></Label>
   </StackLayout>
  </GridLayout>
  <Button text="Modifier mon profil" class="main" (tap)="modifier()"></Button>
 } @else {
  <StackLayout [formGroup]="form">
   <Label text="Prénom" class="field"></Label>
   <TextField formControlName="prenom" hint="Prénom" class="input"></TextField>
   <Label text="Nom" class="field"></Label>
   <TextField formControlName="nom" hint="Nom" class="input"></TextField>
   <Label text="Courriel" class="field"></Label>
   <TextField formControlName="courriel" keyboardType="email" hint="nom@exemple.ca" class="input"></TextField>
   <Label text="Pays de résidence" class="field"></Label>
   <TextField formControlName="residence" hint="Pays" class="input"></TextField>
   @if(erreur()){<Label [text]="erreur()" class="warning" textWrap="true"></Label>}
   <Button text="Enregistrer" class="main" (tap)="sauver()"></Button>
   <Button text="Annuler" class="secondary" (tap)="edition.set(false)"></Button>
  </StackLayout>
 }
</StackLayout>
<Label text="Ces informations restent sur cet appareil." class="muted" textWrap="true" textAlignment="center"></Label>
  </StackLayout></ScrollView>`
})
export class ProfilComponent extends Navigation {
  edition=signal(false);
  erreur=signal('');
  form=inject(FormBuilder).nonNullable.group({
    prenom:['',Validators.required],nom:['',Validators.required],
    courriel:['',[Validators.email,Validators.required]],residence:['',Validators.required]
  });
  initiales(){
    const p=this.carnet.profil();
    return (p.prenom.charAt(0)+p.nom.charAt(0)).toUpperCase() || '✈';
  }
  nom(){ const p=this.carnet.profil(); return (p.prenom+' '+p.nom).trim() || 'Voyageur'; }
  modifier(){
    this.form.reset(this.carnet.profil());
    this.erreur.set('');
    this.edition.set(true);
  }
  sauver(){
    const v=this.form.getRawValue();
    if (this.form.invalid || Object.values(v).some(x=>!x.trim())) return this.erreur.set('Complétez les champs avec un courriel valide.');
    this.carnet.changerProfil({prenom:v.prenom.trim(),nom:v.nom.trim(),courriel:v.courriel.trim(),residence:v.residence.trim()});
    this.edition.set(false);
  }
}

