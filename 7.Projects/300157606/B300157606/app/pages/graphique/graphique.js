
import { compile } from "mathjs";

export function onNavigatingTo(args) {
    const page = args.object;
    const contexte = page.navigationContext || {};
    const expression = contexte.expression || "2*x^2+3*x-2";

    const formule = page.getViewById("formule");
    const graphique = page.getViewById("graphique");

    formule.text = "f(x) = " + expression;

    try {
        const fonction = compile(expression);
        const points = [];

        for (let i = 0; i <= 400; i++) {
            const x = -5 + i / 40;
            const y = fonction.evaluate({ x: x });

            points.push({
                x: x,
                y: typeof y === "number" &&
                   Number.isFinite(y) ? y : null
            });
        }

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
    color: white;
    font-family: Arial, sans-serif;
}

canvas {
    width: 100%;
    height: 320px;
}
</style>
</head>

<body>

<canvas id="canvas" width="600" height="600"></canvas>

<script>
const points = ${JSON.stringify(points)};
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const w = canvas.width;
const h = canvas.height;

const valeurs = points
    .filter(p => p.y !== null)
    .map(p => p.y);

const minY = Math.min(-1, ...valeurs);
const maxY = Math.max(1, ...valeurs);

const X = x => 40 + (x + 5) / 10 * (w - 80);
const Y = y => h - 40 -
    (y - minY) / (maxY - minY) * (h - 80);

ctx.fillStyle = "#05091C";
ctx.fillRect(0, 0, w, h);

ctx.font = "18px Arial";

// Grille verticale
for (let x = -5; x <= 5; x++) {
    ctx.strokeStyle = "#28334A";
    ctx.beginPath();
    ctx.moveTo(X(x), 40);
    ctx.lineTo(X(x), h - 40);
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(x, X(x) - 8, h - 15);
}

// Grille horizontale
for (let i = 0; i <= 10; i++) {
    const y = minY + i * (maxY - minY) / 10;

    ctx.strokeStyle = "#28334A";
    ctx.beginPath();
    ctx.moveTo(40, Y(y));
    ctx.lineTo(w - 40, Y(y));
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(Number(y.toFixed(1)), 2, Y(y));
}

// Axe horizontal
ctx.strokeStyle = "#FFFFFF";
ctx.lineWidth = 2;

ctx.beginPath();
ctx.moveTo(40, Y(0));
ctx.lineTo(w - 40, Y(0));
ctx.stroke();

// Axe vertical
ctx.beginPath();
ctx.moveTo(X(0), 40);
ctx.lineTo(X(0), h - 40);
ctx.stroke();

// Courbe mathematique
ctx.strokeStyle = "#00D500";
ctx.lineWidth = 4;
ctx.beginPath();

let premier = true;

points.forEach(p => {
    if (p.y === null) {
        premier = true;
        return;
    }

    if (premier) {
        ctx.moveTo(X(p.x), Y(p.y));
        premier = false;
    } else {
        ctx.lineTo(X(p.x), Y(p.y));
    }
});

ctx.stroke();

// Titre
ctx.fillStyle = "#FFD700";
ctx.font = "bold 24px Arial";
ctx.fillText("ArtizaNova", 230, 28);

</script>

</body>
</html>`;

        graphique.src = html;

    } catch (error) {
        formule.text = "Impossible de generer le graphique.";
    }
}

export function retour(args) {
    args.object.page.frame.goBack();
}


export function transformerArt(args) {
    const page = args.object.page;
    const contexte = page.navigationContext || {};
    const expression = contexte.expression;

    if (!expression) {
        page.getViewById("formule").text =
            "Aucune equation a transformer.";
        return;
    }

    page.frame.navigate({
        moduleName: "pages/art-studio/art-studio",
        context: {
            expression: expression
        },
        animated: true,
        transition: {
            name: "slideLeft",
            duration: 350
        }
    });
}

