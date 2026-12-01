import { Component, OnInit } from '@angular/core';
import { RadSideDrawer } from 'nativescript-ui-sidedrawer';
import { Application } from '@nativescript/core';

@Component({
    standalone: false,
    selector: 'Featured',
    templateUrl: './featured.component.html'
})
export class FeaturedComponent implements OnInit {

    destinations = [
        { name: 'France', city: 'Paris', flag: 'https://flagcdn.com/w320/fr.png' },
        { name: 'Italie', city: 'Rome', flag: 'https://flagcdn.com/w320/it.png' },
        { name: 'Japon', city: 'Tokyo', flag: 'https://flagcdn.com/w320/jp.png' },
        { name: 'Algérie', city: 'Djanet', flag: 'https://flagcdn.com/w320/dz.png' },
        { name: 'Turquie', city: 'Istanbul', flag: 'https://flagcdn.com/w320/tr.png' },
        { name: 'Suisse', city: 'Zermatt', flag: 'https://flagcdn.com/w320/ch.png' }
    ];

    favoris: any[] = [];

    constructor() {}

    ngOnInit(): void {}

    onDrawerButtonTap(): void {
        const sideDrawer = <RadSideDrawer>Application.getRootView();
        sideDrawer.showDrawer();
    }

    ajouterFavori(destination: any) {
        if (!this.favoris.includes(destination)) {
            this.favoris = [...this.favoris, destination];
        }
    }

    supprimerFavori(destination: any) {
        this.favoris = this.favoris.filter(
            item => item !== destination
        );
    }
}