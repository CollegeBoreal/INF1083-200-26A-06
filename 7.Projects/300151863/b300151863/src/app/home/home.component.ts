import { Component, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { Navigation } from '../menu.component';

@Component({
 selector:'Home', imports:[NativeScriptCommonModule], schemas:[NO_ERRORS_SCHEMA],
 templateUrl:'./home.component.html', styleUrls:['./home.css']
})
export class HomeComponent extends Navigation {
  suggestions = [
    {nom:'Japon', ville:'Tokyo', image:'res://tm_jp'},
    {nom:'Tunisie', ville:'Tunis', image:'res://tm_tn'},
    {nom:'Canada', ville:'Ottawa', image:'res://tm_ca'}
  ];
}
