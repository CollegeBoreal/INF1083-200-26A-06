
function creerEquation(texte) {

    const normalise = texte
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toUpperCase();

    const coefficients = [];

    for (const caractere of normalise) {

        const cp = caractere.codePointAt(0);

        if (caractere >= "A" && caractere <= "Z") {
            coefficients.push(cp - 64);

        } else if (caractere >= "0" && caractere <= "9") {
            coefficients.push(Number(caractere));

        } else if (cp === 0x2D63) {
            coefficients.push(26);

        } else if (cp === 0x2665 || cp === 0x2764) {
            coefficients.push(14);

        } else if (cp === 0x2605 || cp === 0x2606) {
            coefficients.push(5);

        } else if (cp === 0x221E) {
            coefficients.push(8);

        } else if (/[\s.,;:!?_\/\-]/.test(caractere)) {
            continue;

        } else if (cp === 0xFE0F) {
            continue;

        } else {
            coefficients.push(cp);
        }
    }

    if (coefficients.length === 0) {
        return null;
    }

    const termes = [];

    coefficients.forEach((coefficient, index) => {

        const puissance = coefficients.length - index - 1;

        if (coefficient === 0) return;

        if (puissance === 0) {
            termes.push(String(coefficient));

        } else if (puissance === 1) {
            termes.push(coefficient === 1
                ? "x"
                : coefficient + "*x");

        } else {
            termes.push(
                (coefficient === 1 ? "" : coefficient + "*") +
                "x^" + puissance
            );
        }
    });

    return {
        equation: termes.join("+") || "0",
        coefficients: coefficients
    };
}

export function convertir(args) {

    const page = args.object.page;
    const entree = page.getViewById("entree");
    const resultat = page.getViewById("resultat");
    const explication = page.getViewById("explication");

    const texte = entree.text.trim();

    page.equationGeneree = null;

    if (!texte) {

        resultat.text = "Veuillez entrer un mot ou un nombre.";
        explication.text = "";
        return;
    }

    if (texte.length > 40) {

        resultat.text = "Maximum 40 caractères.";
        explication.text = "";
        return;
    }

    const conversion = creerEquation(texte);

    if (!conversion) {

        resultat.text = "Aucun caractère compatible.";
        explication.text = "";
        return;
    }

    page.equationGeneree = conversion.equation;

    resultat.text = "f(x) = " + conversion.equation;

    explication.text =
        "Entrée : " + texte +
        "\n\nCoefficients : " +
        conversion.coefficients.join(", ") +
        "\n\nMéthode de conversion :" +
        "\nA = 1, B = 2, C = 3 ... Z = 26" +
        "\nLes chiffres gardent leur valeur." +
        "\nLes accents sont normalisés." +
        "\nLes espaces sont ignorés." +
        "\nLes alphabets arabe, amazigh et autres utilisent les valeurs Unicode." +
        "\nSymboles : ⵣ = 26, ♥ = 14, ★ = 5, ∞ = 8.";

    entree.dismissSoftInput();
}

export function afficherGraphique(args) {

    const page = args.object.page;

    convertir(args);

    if (!page.equationGeneree) {
        return;
    }

    page.frame.navigate({

        moduleName: "pages/graphique/graphique",

        context: {
            expression: page.equationGeneree
        },

        animated: true
    });
}

export function transformerArt(args) {

    const page = args.object.page;

    convertir(args);

    if (!page.equationGeneree) {
        return;
    }

    page.frame.navigate({

        moduleName: "pages/art-studio/art-studio",

        context: {
            expression: page.equationGeneree
        },

        animated: true,

        transition: {
            name: "slideLeft",
            duration: 350
        }
    });
}

export function effacer(args) {

    const page = args.object.page;

    page.getViewById("entree").text = "";

    page.getViewById("resultat").text =
        "Votre équation apparaîtra ici.";

    page.getViewById("explication").text = "";

    page.equationGeneree = null;
}

export function retour(args) {

    args.object.page.frame.goBack();
}


