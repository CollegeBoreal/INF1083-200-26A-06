import * as SocialShare from "@nativescript/social-share";
import { ApplicationSettings, Label, Button, StackLayout, Dialogs } from "@nativescript/core";

function chargerCreations() {
    try {
        return JSON.parse(
            ApplicationSettings.getString("creations", "[]")
        );
    } catch (error) {
        return [];
    }
}

function afficherCreations(page) {
    const liste = page.getViewById("listeCreations");
    const message = page.getViewById("message");
    const creations = chargerCreations();

    liste.removeChildren();

    if (creations.length === 0) {
        message.text = "Aucune création enregistrée.";
        return;
    }

    message.text = creations.length + " création(s) enregistrée(s).";

    creations.forEach((creation, index) => {
        const carte = new StackLayout();

        carte.backgroundColor = "#151B35";
        carte.borderColor = "#FFD700";
        carte.borderWidth = 1;
        carte.borderRadius = 15;
        carte.padding = 15;
        carte.marginBottom = 15;

        const titre = new Label();
        titre.text = creation.nom || "Création " + (index + 1);
        titre.color = "#FFD700";
        titre.fontSize = 20;
        titre.textWrap = true;

        const equation = new Label();
        equation.text = "f(x) = " + creation.expression;
        equation.color = "#FFFFFF";
        equation.textWrap = true;

        const ouvrir = new Button();
        ouvrir.text = "Voir la création";
        ouvrir.className = "menu-button green";

        ouvrir.on("tap", () => {
            page.frame.navigate({
                moduleName: "pages/art-studio/art-studio",
                context: {
                    expression: creation.expression,
                    rotations: creation.rotations,
                    animation: creation.animation
                },
                animated: true
            });
        });

        const supprimer = new Button();
        supprimer.text = "Supprimer";
        supprimer.className = "menu-button red";

        supprimer.on("tap", async () => {
            const confirmation = await Dialogs.confirm({
                title: "Supprimer la création",
                message: "Voulez-vous supprimer cette création ?",
                okButtonText: "Oui",
                cancelButtonText: "Annuler"
            });

            if (confirmation) {
                creations.splice(index, 1);

                ApplicationSettings.setString(
                    "creations",
                    JSON.stringify(creations)
                );

                afficherCreations(page);
            }
        });

        carte.addChild(titre);
        carte.addChild(equation);
        carte.addChild(ouvrir);
                const partager = new Button();

        partager.text = "Partager la creation";
        partager.className = "menu-button white";

        partager.on("tap", () => {

            const texte =
                "ArtizaNova\n\n" +
                "Creation : " + creation.nom +
                "\nEquation : f(x) = " + creation.expression +
                "\nRotations : " + creation.rotations +
                "\n\nQuand les mathematiques deviennent de l'art.";

            SocialShare.shareText(texte);
        });

        carte.addChild(partager);
        carte.addChild(supprimer);

        liste.addChild(carte);
    });
}

export function onNavigatingTo(args) {
    afficherCreations(args.object);
}

export function actualiser(args) {
    afficherCreations(args.object.page);
}

export async function supprimerTout(args) {
    const page = args.object.page;

    const confirmation = await Dialogs.confirm({
        title: "Galerie ArtizaNova",
        message: "Supprimer toutes les créations ?",
        okButtonText: "Supprimer",
        cancelButtonText: "Annuler"
    });

    if (confirmation) {
        ApplicationSettings.setString("creations", "[]");
        afficherCreations(page);
    }
}

export function retour(args) {
    args.object.page.frame.goBack();
}

