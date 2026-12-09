import { ImageSource, Dialogs } from "@nativescript/core";
import * as imagepicker from "@nativescript/imagepicker";
import * as SocialShare from "@nativescript/social-share";

export async function importerImage(args) {
    const page = args.object.page;

    try {
        const context = imagepicker.create({
            mode: "single",
            copyToAppFolder: "photos"
        });

        await context.authorize();

        const selection = await context.present();

        if (!selection || selection.length === 0) {
            return;
        }

        const image = await ImageSource.fromFile(selection[0].path);

        if (!image) {
            throw new Error("Impossible de charger la photo.");
        }

        page.imageImportee = image;

        page.getViewById("photo").imageSource = image;

        page.getViewById("information").text =
            "Image importee avec succes !" +
            "\nLargeur : " + image.width + " px" +
            "\nHauteur : " + image.height + " px";

    } catch (error) {
        await Dialogs.alert(
            "Erreur importation : " + error.message
        );
    }
}

export function retour(args) {
    args.object.page.frame.goBack();
}

export async function extraireCouleurs(args) {
    const page = args.object.page;

    if (!page.imageImportee) {
        await Dialogs.alert("Importez une image d'abord.");
        return;
    }

    try {
        const bitmap = page.imageImportee.android;

        const largeur = bitmap.getWidth();
        const hauteur = bitmap.getHeight();

        const couleurs = {};

        const pasX = Math.max(1, Math.floor(largeur / 60));
        const pasY = Math.max(1, Math.floor(hauteur / 60));

        for (let y = 0; y < hauteur; y += pasY) {
            for (let x = 0; x < largeur; x += pasX) {

                const pixel = bitmap.getPixel(x, y);

                const r = Math.round(android.graphics.Color.red(pixel) / 32) * 32;
                const g = Math.round(android.graphics.Color.green(pixel) / 32) * 32;
                const b = Math.round(android.graphics.Color.blue(pixel) / 32) * 32;

                const hex = "#" + [r, g, b].map(v =>
                    Math.min(255, v).toString(16).padStart(2, "0")
                ).join("").toUpperCase();

                couleurs[hex] = (couleurs[hex] || 0) + 1;
            }
        }

        const palette = Object.keys(couleurs)
            .sort((a, b) => couleurs[b] - couleurs[a])
            .slice(0, 6);

        page.paletteImage = palette;

        page.getViewById("information").text =
            "Couleurs dominantes :\n\n" +
            palette.join("\n");

    } catch (error) {
        await Dialogs.alert("Erreur : " + error.message);
    }
}


export async function transformerImage(args) {
    const page = args.object.page;

    if (!page.imageImportee) {
        await Dialogs.alert("Importez une image d'abord.");
        return;
    }

    try {
        const bitmap = page.imageImportee.android;

        const miniature = android.graphics.Bitmap.createScaledBitmap(
            bitmap, 100, 100, true
        );

        const points = [];

        function luminosite(x, y) {
            const p = miniature.getPixel(x, y);

            return (
                android.graphics.Color.red(p) * 0.299 +
                android.graphics.Color.green(p) * 0.587 +
                android.graphics.Color.blue(p) * 0.114
            );
        }

        for (let y = 1; y < 99; y++) {
            for (let x = 1; x < 99; x++) {

                const dx = luminosite(x + 1, y) -
                           luminosite(x - 1, y);

                const dy = luminosite(x, y + 1) -
                           luminosite(x, y - 1);

                const intensite = Math.sqrt(dx * dx + dy * dy);

                if (intensite > 35) {
                    points.push({
                        x: (x - 50) * 3,
                        y: (y - 50) * 3
                    });
                }
            }
        }

        if (points.length === 0) {
            await Dialogs.alert("Aucun contour detecte. Essayez une autre photo.");
            return;
        }

        const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta name="viewport"
                  content="width=device-width, initial-scale=1">
            <style>
                body {
                    margin: 0;
                    background: #05091C;
                }
                canvas {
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
            const couleurs = ["#00D500", "#FFFFFF", "#FF0000"];

            ctx.fillStyle = "#05091C";
            ctx.fillRect(0, 0, 600, 600);

            ctx.translate(300, 300);

            for (let k = 0; k < 24; k++) {

                ctx.save();
                ctx.rotate(k * Math.PI * 2 / 24);

                ctx.fillStyle = couleurs[k % 3];
                ctx.shadowColor = couleurs[k % 3];
                ctx.shadowBlur = 4;
                ctx.globalAlpha = 0.65;

                points.forEach(p => {
                    ctx.fillRect(p.x, p.y, 1.5, 1.5);
                });

                ctx.restore();
            }

            ctx.strokeStyle = "#FFD700";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 275, 0, Math.PI * 2);
            ctx.stroke();

        </script>
        </body>
        </html>`;

        page.getViewById("creation").src = html;

        page.creationImage = true;

        page.getViewById("information").text =
            "Transformation artistique terminee !" +
            "\nPoints de contour : " + points.length +
            "\nRotations : 24" +
            "\nCouleurs : vert, blanc et rouge";

    } catch (error) {
        await Dialogs.alert("Erreur : " + error.message);
    }
}


function recupererCreation(page, action) {
    if (!page.creationImage) {
        Dialogs.alert("Transformez une image d'abord.");
        return;
    }

    const native = page.getViewById("creation").android;

    native.evaluateJavascript(
        "document.getElementById('art').toDataURL('image/png')",
        new android.webkit.ValueCallback({
            onReceiveValue: function(valeur) {
                try {
                    const data = JSON.parse(String(valeur));
                    const base64 = data.split(",")[1];
                    const image = ImageSource.fromBase64Sync(base64);

                    action(image);

                } catch (error) {
                    Dialogs.alert("Erreur : " + error.message);
                }
            }
        })
    );
}

export function partagerImage(args) {
    const page = args.object.page;

    recupererCreation(page, function(image) {
        SocialShare.shareImage(image);
    });
}

export function enregistrerImage(args) {
    const page = args.object.page;

    recupererCreation(page, function(image) {
        const dossier = knownFolders.documents();

        const chemin = path.join(
            dossier.path,
            "ArtizaNova_" + Date.now() + ".png"
        );

        const succes = image.saveToFile(chemin, "png");

        Dialogs.alert(
            succes
                ? "Creation enregistree dans les documents de l'application."
                : "Impossible d'enregistrer la creation."
        );
    });
}

import { knownFolders, path } from "@nativescript/core";


