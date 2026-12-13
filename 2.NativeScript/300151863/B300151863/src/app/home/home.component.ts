import { Component, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';

@Component({
 selector: 'Home',
 imports: [NativeScriptCommonModule],
 schemas: [NO_ERRORS_SCHEMA],
 templateUrl: './home.component.html',
 styleUrls: ['./home.css']
})
export class HomeComponent {
 villes = ['Ottawa', 'Paris', 'Tunis'];
}
