import { ImageSource } from "@nativescript/core";
import * as SocialShare from "@nativescript/social-share";
import { ApplicationSettings, Dialogs } from "@nativescript/core";

import { compile } from "mathjs";

export function onNavigatingTo(args) {
    const page = args.object;
    const contexte = page.navigationContext || {};

    page.getViewById("equation").text =
        contexte.expression || "cos(x)+sin(x^3)";

    if (typeof contexte.rotations === "number") {
        page.getViewById("rotations").value = contexte.rotations;
    }

    creerArt(page, contexte.animation === true);
}

export function genererArt(args) {
    creerArt(args.object.page, false);
}

export function animerArt(args) {
    creerArt(args.object.page, true);
}

export function arreterArt(args) {
    creerArt(args.object.page, false);
}

function creerArt(page, animation) {

    const equation = page.getViewById("equation");
    const rotations = page.getViewById("rotations");
    const creation = page.getViewById("creation");
    const description = page.getViewById("description");

    const expression = equation.text.trim()
        .replace(/^(f\(x\)|y)\s*=\s*/i, "");

    const nombre = Math.round(rotations.value);

    if (!expression) {
        description.text = "Veuillez entrer une équation.";
        return;
    }

    try {
        const fonction = compile(expression);
        const points = [];

        for (let i = 0; i <= 400; i++) {

            const x = -2 + i / 100;
            const y = fonction.evaluate({ x: x });

            points.push({
                x: x,
                y: typeof y === "number" &&
                   Number.isFinite(y) ? y : null
            });
        }

        const valeurs = points
            .filter(p => p.y !== null)
            .map(p => Math.abs(p.y));

        if (valeurs.length === 0) {
            throw new Error("Aucune valeur réelle.");
        }

        const maximum = Math.max(1, ...valeurs);

        const html = `
<!DOCTYPE html>
<html>
<head>

<meta name="viewport"
      content="width=device-width, initial-scale=1.0">

<style>
body {
    margin: 0;
    background: #05091C;
    overflow: hidden;
}

canvas {
    display: block;
    width: 100%;
    height: auto;
}
</style>

</head>

<body>

<canvas id="art" width="600" height="600"></canvas>

<script>

const canvas = document.getElementById("art");
const ctx = canvas.getContext("2d");

const points = ${JSON.stringify(points)};
const nombre = ${nombre};
const maximum = ${maximum};
const animation = ${animation};

const couleurs = [
    "#00D500",
    "#FFFFFF",
    "#FF0000"
];

let angle = 0;

function dessiner() {

    ctx.fillStyle = "#05091C";
    ctx.fillRect(0, 0, 600, 600);

    ctx.save();
    ctx.translate(300, 300);
    ctx.rotate(angle);

    // Cercles lumineux

    for (let j = 0; j < 3; j++) {

        ctx.beginPath();
        ctx.strokeStyle = couleurs[j];
        ctx.lineWidth = 2;
        ctx.shadowColor = couleurs[j];
        ctx.shadowBlur = 10;

        ctx.arc(
            0, 0,
            270 - j * 6,
            0, Math.PI * 2
        );

        ctx.stroke();
    }

    // Rotations et symétries

    for (let k = 0; k < nombre; k++) {

        ctx.save();

        ctx.rotate(
            k * Math.PI * 2 / nombre
        );

        ctx.strokeStyle = couleurs[k % 3];
        ctx.shadowColor = couleurs[k % 3];
        ctx.shadowBlur = 5;
        ctx.lineWidth = 1.3;

        for (let miroir of [1, -1]) {

            ctx.beginPath();

            let premier = true;

            points.forEach(p => {

                if (p.y === null) {
                    premier = true;
                    return;
                }

                const x = p.x * 85;
                const y = p.y / maximum * 155 * miroir;

                if (premier) {
                    ctx.moveTo(x, y);
                    premier = false;
                } else {
                    ctx.lineTo(x, y);
                }

            });

            ctx.stroke();
        }

        ctx.restore();
    }

    ctx.restore();

    if (animation) {
        angle += 0.008;
        requestAnimationFrame(dessiner);
    }
}

dessiner();

</script>

</body>
</html>`;

        creation.src = html;

        page.creationActuelle = {
            expression: expression,
            rotations: nombre,
            symetrie: true,
            couleurs: ["#00D500", "#FFFFFF", "#FF0000"],
            animation: animation
        };

        // Description corrigée

        description.text =
            "Équation : " + expression +
            "\nRotations : " + nombre +
            "\nSymétrie : activée" +
            "\nCouleurs : vert, blanc et rouge" +
            "\nAnimation : " +
            (animation ? "activée" : "arrêtée");

    } catch (error) {

        description.text =
            "Impossible de générer la création. " +
            "Vérifiez votre équation.";
    }
}

export function retour(args) {
    args.object.page.frame.goBack();
}


export async function enregistrerCreation(args) {

    const page = args.object.page;

    if (!page.creationActuelle) {
        await Dialogs.alert("Generez une creation avant de l'enregistrer.");
        return;
    }

    const resultat = await Dialogs.prompt({
        title: "Galerie ArtizaNova",
        message: "Donnez un nom a votre creation.",
        defaultText: "Ma creation",
        okButtonText: "Enregistrer",
        cancelButtonText: "Annuler"
    });

    if (!resultat.result) {
        return;
    }

    let creations = [];

    try {
        creations = JSON.parse(
            ApplicationSettings.getString("creations", "[]")
        );

        if (!Array.isArray(creations)) {
            creations = [];
        }

    } catch (error) {
        creations = [];
    }

    creations.push({
        ...page.creationActuelle,
        id: Date.now().toString(),
        nom: resultat.text.trim() || "Ma creation",
        date: new Date().toISOString()
    });

    ApplicationSettings.setString(
        "creations",
        JSON.stringify(creations)
    );

    await Dialogs.alert({
        title: "ArtizaNova",
        message: "Creation enregistree avec succes !",
        okButtonText: "OK"
    });
}



export async function partagerImage(args) {
    const page = args.object.page;

    try {
        const vue = page.getViewById("creation");
        const native = vue.android;

        if (!native || !page.creationActuelle) {
            await Dialogs.alert("Generez une creation avant de la partager.");
            return;
        }

        native.evaluateJavascript(
            "document.getElementById('art').toDataURL('image/png')",
            new android.webkit.ValueCallback({
                onReceiveValue: function(valeur) {
                    try {
                        const data = JSON.parse(String(valeur));
                        const base64 = data.split(",")[1];

                        const image = ImageSource.fromBase64Sync(base64);

                        SocialShare.shareImage(image);

                    } catch (error) {
                        Dialogs.alert("Erreur image : " + error.message);
                    }
                }
            })
        );

    } catch (error) {
        await Dialogs.alert("Erreur : " + error.message);
    }
}
