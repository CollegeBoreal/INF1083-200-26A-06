
import { compile } from "mathjs";

export function calculer(args) {
    const page = args.object.page;
    const equation = page.getViewById("equation");
    const resultat = page.getViewById("resultat");

    let expression = equation.text.trim();

    if (!expression) {
        resultat.text = "Veuillez entrer une equation.";
        return;
    }

    try {
        expression = expression.replace(/^(f\(x\)|y)\s*=\s*/i, "");

        const formule = compile(expression);

        let texte = "Equation : " + expression + "\n\n";
        texte += "Tableau de valeurs :\n\n";

        for (let x = -3; x <= 3; x++) {
            const y = formule.evaluate({ x: x });

            if (typeof y !== "number" || !Number.isFinite(y)) {
                throw new Error("Resultat non reel ou non fini.");
            }

            texte += "x = " + x + " | f(x) = "
                + Number(y.toFixed(4)) + "\n";
        }

        resultat.text = texte;

    } catch (error) {
        resultat.text = "Equation invalide.\n"
            + "Verifiez votre expression mathematique.";
    }
}

export function afficherGraphique(args) {
    const page = args.object.page;
    const equation = page.getViewById("equation");
    const resultat = page.getViewById("resultat");

    const expression = equation.text.trim()
        .replace(/^(f\(x\)|y)\s*=\s*/i, "");

    if (!expression) {
        resultat.text = "Veuillez entrer une equation.";
        return;
    }

    try {
        compile(expression);

        page.frame.navigate({
            moduleName: "pages/graphique/graphique",
            context: {
                expression: expression
            },
            animated: true
        });

    } catch (error) {
        resultat.text = "Equation invalide.";
    }
}

export function transformerArt(args) {
    const page = args.object.page;
    const equation = page.getViewById("equation");
    const resultat = page.getViewById("resultat");

    const expression = equation.text.trim()
        .replace(/^(f\(x\)|y)\s*=\s*/i, "");

    if (!expression) {
        resultat.text = "Veuillez entrer une equation.";
        return;
    }

    try {
        compile(expression);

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

    } catch (error) {
        resultat.text = "Equation invalide.";
    }
}
