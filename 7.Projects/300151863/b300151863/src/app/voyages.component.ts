import { Component, inject, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Navigation } from './menu.component';
import { Voyage } from './carnet.service';

@Component({
  selector:'Voyages', schemas:[NO_ERRORS_SCHEMA],
  imports:[NativeScriptCommonModule, NativeScriptFormsModule, ReactiveFormsModule],
  template:`<ScrollView><StackLayout class="page">
<Label text="Mes voyages" class="title"></Label>
@if (edition()) {
 <StackLayout [formGroup]="form" class="card">
  <Label [text]="id ? 'Modifier le voyage' : 'Nouveau voyage'" fontSize="19" fontWeight="bold"></Label>
  <Label text="Destination" class="field"></Label>
  <TextField formControlName="destination" hint="Ville ou pays" class="input"></TextField>
  <Label text="Départ · AAAA-MM-JJ" class="field"></Label>
  <TextField formControlName="depart" hint="2027-06-10" class="input"></TextField>
  <Label text="Retour · AAAA-MM-JJ" class="field"></Label>
  <TextField formControlName="retour" hint="2027-06-18" class="input"></TextField>
  <Label text="Budget prévu · CAD" class="field"></Label>
  <TextField formControlName="budget" keyboardType="number" hint="1 500" class="input"></TextField>
  @if (erreur()){<Label [text]="erreur()" class="warning" textWrap="true"></Label>}
  <Button text="Enregistrer" class="main" (tap)="sauver()"></Button>
  <Button text="Annuler" class="secondary" (tap)="edition.set(false)"></Button>
 </StackLayout>
} @else {
 <Button text="+   Ajouter un voyage" class="main" (tap)="modifier()"></Button>
 @for(v of carnet.voyages(); track v.id) {
  <StackLayout class="card">
   <Label [text]="v.destination" fontSize="21" fontWeight="bold" textWrap="true"></Label>
   <Label [text]="date(v.depart) + '   →   ' + date(v.retour)" fontSize="14" marginTop="8"></Label>
   <Label [text]="'Budget   ·   ' + v.budget + ' CAD'" class="note"></Label>
   @if(confirme() === v.id){
    <Label text="Supprimer ce voyage ?" class="warning"></Label>
    <GridLayout columns="*,*" height="50">
     <Button text="Annuler" class="secondary" (tap)="confirme.set(0)"></Button>
     <Button col="1" text="Confirmer" class="danger" (tap)="carnet.supprimer(v.id); confirme.set(0)"></Button>
    </GridLayout>
   } @else {
    <GridLayout columns="*,*" height="50">
     <Button text="Modifier" class="secondary" (tap)="modifier(v)"></Button>
     <Button col="1" text="Supprimer" class="danger" (tap)="confirme.set(v.id)"></Button>
    </GridLayout>
   }
  </StackLayout>
 } @empty {
  <StackLayout class="card">
   <Image src="res://tm_bag1" width="42" height="42" margin="12"></Image>
   <Label text="Votre premier séjour commence ici." textWrap="true" textAlignment="center" fontSize="18"></Label>
   <Label text="Choisissez une destination, vos dates et un budget." class="sub" textWrap="true" textAlignment="center"></Label>
  </StackLayout>
 }
}
  </StackLayout></ScrollView>`
})
export class VoyagesComponent extends Navigation {
  edition=signal(false);
  confirme=signal(0);
  erreur=signal('');
  id=0;
  form=inject(FormBuilder).nonNullable.group({
    destination:['', Validators.required], depart:['', Validators.required],
    retour:['', Validators.required], budget:['', Validators.required]
  });
  ngOnInit(){
    if(this.carnet.destination){
      this.modifier();
      this.carnet.destination='';
    }
  }
  modifier(v?:Voyage) {
    this.id=v?.id || 0;
    this.form.reset({destination:v?.destination || this.carnet.destination, depart:v?.depart || '',
      retour:v?.retour || '', budget:v ? String(v.budget) : ''});
    this.confirme.set(0);
    this.erreur.set('');
    this.edition.set(true);
  }
  date(s:string){return s.split('-').reverse().join('/');}
  valide(s:string){
    const d=new Date(s+'T00:00:00Z');
    return /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(d.getTime()) && d.toISOString().slice(0,10)===s;
  }
  sauver(){
    const v=this.form.getRawValue();
    const montant=String(v.budget).trim().replace(/\s/g,'').replace(',','.');
    if(this.form.invalid || !v.destination.trim()) return this.erreur.set('Remplissez tous les champs.');
    if(!this.valide(v.depart)||!this.valide(v.retour)) return this.erreur.set('Vérifiez les dates au format AAAA-MM-JJ.');
    if(v.retour<v.depart) return this.erreur.set('Le retour doit suivre le départ.');
    if(!/^\d+(\.\d{1,2})?$/.test(montant)||!Number.isFinite(Number(montant))) return this.erreur.set('Budget positif ou nul, avec deux décimales maximum.');
    this.carnet.enregistrer({...v,destination:v.destination.trim(),budget:Number(montant),id:this.id || Date.now()});
    this.edition.set(false);
  }
}

