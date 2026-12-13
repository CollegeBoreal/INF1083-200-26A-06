import { Component, inject, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';

import { Navigation } from './menu.component';


@Component({
  selector:'Favoris', schemas:[NO_ERRORS_SCHEMA],
  imports:[NativeScriptCommonModule],
  template:`<ScrollView><StackLayout class="page">
<Label text="Favoris" class="title"></Label>
<Label text="Vos destinations enregistrées" class="sub"></Label>
@for (p of carnet.favoris(); track p.code) {
 <StackLayout class="card">
  <GridLayout columns="*,46">
   <Label [text]="p.drapeau + '  ' + p.nom" class="section" textWrap="true"></Label>
   <Button col="1" text="♥" class="heart" accessibilityLabel="Retirer des favoris" (tap)="carnet.basculer(p)"></Button>
  </GridLayout>
  <Label [text]="p.capitale + ' · ' + p.continent" class="muted" textWrap="true"></Label>
  <GridLayout columns="*,*" height="55" marginTop="8">
   <Button text="Détails" class="secondary" (tap)="explorer(p.code)"></Button>
   <Button col="1" text="Planifier" class="small" marginLeft="6" (tap)="planifier(p.nom)"></Button>
  </GridLayout>
 </StackLayout>
} @empty {
 <StackLayout class="card">
  <Image src="res://tm_heart1" width="40" height="40" margin="12"></Image>
  <Label text="Gardez vos coups de cœur ici." fontSize="18" textWrap="true" textAlignment="center"></Label>
  <Label text="Touchez le cœur sur une fiche pays pour l’enregistrer." class="sub" textWrap="true" textAlignment="center"></Label>
 </StackLayout>
}
<Button text="Explorer les pays" class="main" (tap)="ouvrir('explorer')"></Button>
  </StackLayout></ScrollView>`
})
export class FavorisComponent extends Navigation {

}

