import { Observable } from '@nativescript/core';

export class HelloWorldModel extends Observable {
    public drivers = [
        {
            name: "Max Verstappen",
            team: "Red Bull Racing"
        },
        {
            name: "Lando Norris",
            team: "McLaren"
        },
        {
            name: "Charles Leclerc",
            team: "Ferrari"
        },
        {
            name: "Lewis Hamilton",
            team: "Ferrari"
        },
        {
            name: "George Russell",
            team: "Mercedes"
        },
        {
            name: "Oscar Piastri",
            team: "McLaren"
        },
        {
            name: "Fernando Alonso",
            team: "Aston Martin"
        },
        {
            name: "Pierre Gasly",
            team: "Alpine"
        }
    ];
}