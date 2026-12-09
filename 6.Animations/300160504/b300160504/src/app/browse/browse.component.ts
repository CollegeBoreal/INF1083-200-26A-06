import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { RadSideDrawer } from 'nativescript-ui-sidedrawer';
import { Application, View } from '@nativescript/core';

@Component({
    selector: 'Browse',
    standalone: false,
    templateUrl: './browse.component.html'
})
export class BrowseComponent implements OnInit {

    // Récupère l'élément marqué #cible dans le HTML
    @ViewChild('cible', { static: false }) cible!: ElementRef<View>;

    etat = 'Appuie sur ANIMER';

    constructor() {}

    ngOnInit(): void {}

    onDrawerButtonTap(): void {
        const sideDrawer = <RadSideDrawer>Application.getRootView();
        sideDrawer.showDrawer();
    }

    // Animation impérative : une suite d'animations enchaînées avec des Promises (.then)
    animate(): void {
        const view = this.cible.nativeElement;
        const duration = 300;
        this.etat = 'Animation en cours...';

        view.animate({ opacity: 0, duration: duration })
            .then(() => view.animate({ opacity: 1, duration: duration }))
            .then(() => view.animate({ translate: { x: 80, y: 80 }, duration: duration }))
            .then(() => view.animate({ translate: { x: 0, y: 0 }, duration: duration }))
            .then(() => view.animate({ scale: { x: 3, y: 3 }, duration: duration }))
            .then(() => view.animate({ scale: { x: 1, y: 1 }, duration: duration }))
            .then(() => view.animate({ rotate: 180, duration: duration }))
            .then(() => view.animate({ rotate: 0, duration: duration }))
            .then(() => {
                this.etat = 'Animation terminée ✅';
                console.log('Animation finished');
            })
            .catch((e) => {
                console.log(e.message);
            });
    }
}
