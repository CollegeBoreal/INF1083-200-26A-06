import { Component, inject, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Navigation } from './menu.component';
import { Pays, PaysService } from './home/pays.service';
import { Subscription } from 'rxjs';

@Component({
  selector:'Recherche', schemas:[NO_ERRORS_SCHEMA],
  imports:[NativeScriptCommonModule, NativeScriptFormsModule, ReactiveFormsModule],
  template:`<ScrollView><StackLayout class="page">
<Label text="Explorer" class="title"></Label>
<Label text="Un pays ou une capitale" class="sub"></Label>
<GridLayout columns="*,74" height="56" marginBottom="10">
 <TextField [formControl]="champ" hint="Ex. Japon, Tunis" returnKeyType="search" (returnPress)="chercher()" class="input"></TextField>
 <Button col="1" text="Trouver" class="small" (tap)="chercher()" marginLeft="6"></Button>
</GridLayout>
@if(message()){<Label [text]="message()" class="note" textWrap="true"></Label>}
@for (option of options(); track option[0]) {
 <Button class="secondary" [text]="option[1][0] + '  →'" (tap)="charger(option[0])"></Button>
}
@if (pays(); as p) {
 <StackLayout class="card">
  <GridLayout columns="*,48" marginBottom="10">
   <Label [text]="p.drapeau + '  ' + p.nom" fontSize="21" fontWeight="bold" textWrap="true" verticalAlignment="middle"></Label>
   <Button col="1" [text]="carnet.aime(p.code) ? '♥' : '♡'" class="heart" (tap)="carnet.basculer(p)" [accessibilityLabel]="carnet.aime(p.code) ? 'Retirer des favoris' : 'Ajouter aux favoris'"></Button>
  </GridLayout>
  @for (ligne of lignes(p); track ligne[0]) {
   <GridLayout columns="88,*" paddingTop="6" paddingBottom="6">
    <Label [text]="ligne[0]" class="muted"></Label>
    <Label col="1" [text]="ligne[1]" fontSize="14" textWrap="true"></Label>
   </GridLayout>
  }
  <Button text="Planifier ce voyage" class="main" (tap)="planifier(p.nom)"></Button>
 </StackLayout>
} @else if(!message() && !options().length) {
 <Label text="À découvrir" class="section"></Label>
 @for (nom of ['Japon','Tunisie','Canada']; track nom) {
  <Button [text]="nom + '   →'" class="secondary" (tap)="suggestion(nom)"></Button>
 }
}
  </StackLayout></ScrollView>`
})
export class RechercheComponent extends Navigation {
  api = inject(PaysService);
  champ = inject(FormBuilder).nonNullable.control('');
  pays = signal<Pays|null>(null);
  message = signal('');
  options = signal<[string,string[]][]>([]);
  requete?: Subscription;
  ngOnInit() {
    if (this.carnet.recherche) {
      this.suggestion(this.carnet.recherche);
      this.carnet.recherche = '';
    }
  }
  suggestion(nom:string) { this.champ.setValue(nom); this.chercher(); }
  chercher() {
    this.requete?.unsubscribe();
    this.pays.set(null);
    this.message.set('');
    const liste = this.api.trouver(this.champ.value);
    this.options.set(liste.slice(0,12));
    if (!liste.length) this.message.set(this.champ.value.trim() ? 'Aucune destination trouvée. Vérifiez le nom.' : 'Saisissez un pays ou une capitale.');
    else if (liste.length===1) this.charger(liste[0][0]);
    else if (liste.length>12) this.message.set('Précisez la recherche pour affiner ces 12 résultats.');
  }
  charger(code:string) {
    this.requete?.unsubscribe();
    this.options.set([]);
    this.message.set('Chargement…');
    this.requete=this.api.fiche(code).subscribe({
      next: p=>{this.pays.set(p); this.message.set('');},
      error: ()=>{
        const favori=this.carnet.favoris().find(f=>f.code===code);
        this.pays.set(favori || null);
        this.message.set(favori ? 'Hors connexion · fiche enregistrée' : 'Fiche indisponible. Vérifiez la connexion et réessayez.');
      }
    });
  }
  lignes(p:Pays) {
    return [['Capitale',p.capitale],['Continent',p.continent],['Population',p.population],['Langues',p.langues],['Monnaie',p.monnaie]];
  }
  ngOnDestroy(){this.requete?.unsubscribe();}
}

