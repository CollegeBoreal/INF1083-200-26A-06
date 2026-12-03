import { Observable } from '@nativescript/core';

export function createViewModel() {
    const viewModel = new Observable();

    viewModel.items = [
        {
            name: "Toronto",
            description: "Une grande ville du Canada.",
            image: "~/images/toronto.png"
        },
        {
            name: "Paris",
            description: "La capitale de la France.",
            image: "~/images/paris.png"
        },
        {
            name: "Alger",
            description: "La capitale de l'Algérie.",
            image: "~/images/alger.png"
        },
        {
            name: "Istanbul",
            description: "Une ville historique de Turquie.",
            image: "~/images/istanbul.png"
        },
        {
            name: "Rome",
            description: "La capitale de l'Italie.",
            image: "~/images/rome.png"
        }
    ];

    return viewModel;
}