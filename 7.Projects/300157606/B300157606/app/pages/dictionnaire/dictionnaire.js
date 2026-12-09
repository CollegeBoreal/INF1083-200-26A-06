
const dictionnaire = {
    "yema": ["Yema", "Famille", "Maman, ma mère.", "Kabyle"],
    "vava": ["Vava", "Famille", "Papa, mon père.", "Kabyle"],
    "wetma": ["Wetma", "Famille", "Ma sœur.", "Kabyle"],
    "gema": ["Gema", "Famille", "Mon frère.", "Kabyle"],
    "maman": ["Maman", "Famille", "Terme affectueux pour désigner sa mère.", "Français"],
    "papa": ["Papa", "Famille", "Terme affectueux pour désigner son père.", "Français"],
    "djida": ["Djida", "Famille", "Grand-mère, selon l'usage familial.", "Usage maghrébin"],

    "amour": ["Amour", "Sentiment", "Sentiment profond d'affection et d'attachement.", "Français"],
    "amour eternel": ["Amour éternel", "Sentiment", "Un amour que l'on souhaite voir durer toujours.", "Français"],
    "love": ["Love", "Sentiment", "Amour en anglais.", "Anglais"],
    "amitie": ["Amitié", "Sentiment", "Relation fondée sur l'affection et la confiance.", "Français"],
    "bonheur": ["Bonheur", "Sentiment", "État de satisfaction et de joie.", "Français"],
    "espoir": ["Espoir", "Sentiment", "Attente confiante d'un avenir meilleur.", "Français"],

    "fleur": ["Fleur", "Nature", "Partie reproductrice de certaines plantes.", "Français"],
    "desert": ["Désert", "Nature", "Région caractérisée par de faibles précipitations.", "Français"],
    "ciel": ["Ciel", "Nature", "Espace visible au-dessus de la Terre.", "Français"],
    "nuit": ["Nuit", "Nature", "Période comprise entre le coucher et le lever du soleil.", "Français"],
    "soleil": ["Soleil", "Astronomie", "Étoile située au centre du système solaire.", "Français"],
    "lune": ["Lune", "Astronomie", "Satellite naturel de la Terre.", "Français"],
    "etoile": ["Étoile", "Astronomie", "Astre produisant sa propre lumière.", "Français"],

    "algerie": ["Algérie", "Pays", "Pays d'Afrique du Nord dont la capitale est Alger.", "Afrique"],
    "canada": ["Canada", "Pays", "Pays d'Amérique du Nord dont la capitale est Ottawa.", "Amérique du Nord"],
    "france": ["France", "Pays", "Pays dont la capitale est Paris.", "Europe"],
    "espagne": ["Espagne", "Pays", "Pays européen dont la capitale est Madrid.", "Europe"],
    "usa": ["USA", "Pays", "États-Unis d'Amérique, dont la capitale est Washington.", "Amérique du Nord"],

    "tizi ouzou": ["Tizi Ouzou", "Ville", "Ville algérienne située en Kabylie.", "Algérie"],
    "bejaia": ["Béjaïa", "Ville", "Ville portuaire de Kabylie située au bord de la Méditerranée.", "Algérie"],
    "alger": ["Alger", "Ville", "Capitale de l'Algérie.", "Algérie"],
    "boghni": ["Boghni", "Ville", "Commune située dans la wilaya de Tizi Ouzou.", "Algérie"],
    "ouadhia": ["Ouadhia", "Ville", "Commune de Kabylie dans la wilaya de Tizi Ouzou.", "Algérie"],
    "beni yani": ["Beni Yeni", "Commune", "Commune de Kabylie connue notamment pour ses bijoux traditionnels.", "Algérie"],
    "beni yeni": ["Beni Yeni", "Commune", "Commune de Kabylie connue notamment pour ses bijoux traditionnels.", "Algérie"],
    "dbk": ["DBK", "Ville", "Abréviation de Draâ Ben Khedda.", "Algérie"],
    "boumerdes": ["Boumerdès", "Ville", "Ville côtière du nord de l'Algérie.", "Algérie"],
    "mosteghanem": ["Mostaganem", "Ville", "Ville portuaire de l'ouest algérien.", "Algérie"],
    "mostaganem": ["Mostaganem", "Ville", "Ville portuaire de l'ouest algérien.", "Algérie"],
    "toronto": ["Toronto", "Ville", "Capitale de la province de l'Ontario.", "Canada"],

    "tina": ["Tina", "Prénom", "Prénom féminin utilisé dans plusieurs cultures.", "Origines multiples"],
    "ouahiba": ["Ouahiba", "Prénom", "Prénom féminin associé à l'idée de donner.", "Arabe"],
    "adam": ["Adam", "Prénom", "Prénom masculin présent dans plusieurs traditions religieuses.", "Tradition sémitique"],
    "mazigh": ["Mazigh", "Prénom", "Prénom associé à l'identité et à la culture amazighes.", "Amazigh"],
    "abed kader": ["Abed Kader", "Prénom", "Prénom masculin composé.", "Arabe"],
    "rayan": ["Rayan", "Prénom", "Prénom masculin utilisé notamment dans les cultures arabophones.", "Arabe"],
    "ghani": ["Ghani", "Prénom", "Prénom associé à l'idée de richesse ou d'abondance.", "Arabe"],
    "muslim": ["Muslim", "Prénom ou terme", "Désigne une personne de confession musulmane.", "Arabe"],

    "printemps": ["Printemps", "Saison", "Saison qui succède à l'hiver.", "Nature"],
    "ete": ["Été", "Saison", "Saison qui succède au printemps.", "Nature"],
    "automne": ["Automne", "Saison", "Saison qui succède à l'été.", "Nature"],
    "hiver": ["Hiver", "Saison", "Saison qui succède à l'automne.", "Nature"],

    "42": ["42", "Nombre", "Nombre entier naturel situé entre 41 et 43.", "Mathématiques"],
    "1992": ["1992", "Nombre et année", "Nombre entier pouvant représenter une année.", "Calendrier"],
    "1994": ["1994", "Nombre et année", "Nombre entier pouvant représenter une année.", "Calendrier"],
    "18-03-1994": ["18-03-1994", "Date", "18 mars 1994.", "Calendrier"],
    "05-07-1992": ["05-07-1992", "Date", "5 juillet 1992.", "Calendrier"],

    "ⵣ": ["ⵣ", "Symbole", "Lettre Yaz du tifinagh et symbole de l'identité amazighe.", "Amazigh"],
    "♥": ["♥", "Symbole", "Symbole représentant l'amour et l'affection.", "Universel"],
    "❤": ["❤", "Symbole", "Symbole représentant l'amour.", "Universel"],
    "★": ["★", "Symbole", "Représentation graphique d'une étoile.", "Universel"],
    "☆": ["☆", "Symbole", "Représentation graphique d'une étoile.", "Universel"],
    "∞": ["∞", "Symbole", "Symbole mathématique de l'infini.", "Mathématiques"],

    "artizanova": ["ArtizaNova", "Application", "Application qui transforme les mathématiques en créations artistiques.", "Projet INF1083 - Collège Boréal"]
};

function normaliser(texte) {
    return texte
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/\s+/g, " ");
}

function creerEquation(texte) {
    const normalise = normaliser(texte).toUpperCase();
    const coefficients = [];

    for (const caractere of normalise) {
        if (caractere >= "A" && caractere <= "Z") {
            coefficients.push(caractere.charCodeAt(0) - 64);
        } else if (caractere >= "0" && caractere <= "9") {
            coefficients.push(Number(caractere));
        } else if (caractere === "ⵣ") {
            coefficients.push(26);
        } else if (caractere === "♥" || caractere === "❤") {
            coefficients.push(14);
        } else if (caractere === "★" || caractere === "☆") {
            coefficients.push(5);
        } else if (caractere === "∞") {
            coefficients.push(8);
        } else if (/[\s.,;:!?_\/\-]/.test(caractere)) {
            continue;
        } else {
            coefficients.push(caractere.codePointAt(0));
        }
    }

    if (coefficients.length === 0) {
        return null;
    }

    const termes = [];

    coefficients.forEach((coefficient, index) => {
        const puissance = coefficients.length - index - 1;

        if (coefficient === 0) {
            return;
        }

        if (puissance === 0) {
            termes.push(String(coefficient));
        } else if (puissance === 1) {
            termes.push(
                coefficient === 1 ? "x" : coefficient + "*x"
            );
        } else {
            termes.push(
                (coefficient === 1 ? "" : coefficient + "*")
                + "x^" + puissance
            );
        }
    });

    return termes.join("+") || "0";
}

export function rechercher(args) {
    const page = args.object.page;
    const recherche = page.getViewById("recherche");
    const mot = page.getViewById("mot");
    const categorie = page.getViewById("categorie");
    const definition = page.getViewById("definition");
    const origine = page.getViewById("origine");
    const equation = page.getViewById("equation");

    const texte = recherche.text.trim();

    page.equationGeneree = null;

    mot.text = "Mot recherché";
    categorie.text = "";
    origine.text = "";
    equation.text = "";

    if (!texte) {
        definition.text = "Veuillez entrer un mot.";
        return;
    }

    if (texte.length > 40) {
        definition.text = "Maximum 40 caractères.";
        return;
    }

    const cle = normaliser(texte);

    const entree = Object.prototype.hasOwnProperty.call(
        dictionnaire, cle
    ) ? dictionnaire[cle] : null;

    if (entree) {
        mot.text = entree[0];
        categorie.text = entree[1];
        definition.text = entree[2];
        origine.text = entree[3];
    } else if (/^[a-z]$/.test(cle)) {
        mot.text = texte.toUpperCase();
        categorie.text = "Lettre";
        definition.text = "Lettre de l'alphabet latin.";
        origine.text = "Alphabet latin";
    } else if (/^\d+$/.test(cle)) {
        mot.text = texte;
        categorie.text = "Nombre";
        definition.text = "Nombre entier naturel.";
        origine.text = "Mathématiques";
    } else {
        mot.text = texte;
        categorie.text = "Entrée personnalisée";
        definition.text =
            "Ce mot ne figure pas encore dans le dictionnaire. "
            + "Vous pouvez néanmoins le convertir en équation.";
        origine.text = "Non renseignée";
    }

    const resultat = creerEquation(texte);

    if (resultat !== null) {
        page.equationGeneree = resultat;
        equation.text = "f(x) = " + resultat;
    } else {
        equation.text = "Aucun caractère compatible.";
    }

    recherche.dismissSoftInput();
}

export function afficherGraphique(args) {
    const page = args.object.page;

    rechercher(args);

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

    rechercher(args);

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

export function afficherTous(args) {
    const page = args.object.page;
    const liste = page.getViewById("listeMots");

    const mots = [...new Set(
        Object.values(dictionnaire).map(entree => entree[0])
    )];

    liste.text =
        "Mots disponibles dans ArtizaNova :\n\n"
        + mots.join(" • ");
}

export function effacer(args) {
    const page = args.object.page;

    page.getViewById("recherche").text = "";
    page.getViewById("mot").text = "Mot recherché";
    page.getViewById("categorie").text = "";
    page.getViewById("definition").text =
        "La définition apparaîtra ici.";
    page.getViewById("origine").text = "";
    page.getViewById("equation").text = "";
    page.getViewById("listeMots").text = "";

    page.equationGeneree = null;
}

export function retour(args) {
    args.object.page.frame.goBack();
}


