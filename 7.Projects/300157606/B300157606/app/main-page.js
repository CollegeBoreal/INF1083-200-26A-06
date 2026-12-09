export function openMathStudio(args) {
    const page = args.object.page;

    page.frame.navigate({
        moduleName: "pages/math-studio/math-studio",
        animated: true,
        transition: {
            name: "slideLeft",
            duration: 350
        }
    });
}

export function openArtStudio(args) {
    const page = args.object.page;

    page.frame.navigate({
        moduleName: "pages/art-studio/art-studio",
        animated: true,
        transition: {
            name: "slideLeft",
            duration: 350
        }
    });
}

export function openConversions(args) {
    const page = args.object.page;

    page.frame.navigate({
        moduleName: "pages/conversions/conversions",
        animated: true,
        transition: {
            name: "slideLeft",
            duration: 350
        }
    });
}

export function openDictionnaire(args) {
    const page = args.object.page;

    page.frame.navigate({
        moduleName: "pages/dictionnaire/dictionnaire",
        animated: true,
        transition: {
            name: "slideLeft",
            duration: 350
        }
    });
}

export function openGalerie(args) {
    const page = args.object.page;

    page.frame.navigate({
        moduleName: "pages/galerie/galerie",
        animated: true,
        transition: {
            name: "slideLeft",
            duration: 350
        }
    });
}
export function openImportation(args) {
    const page = args.object.page;

    page.frame.navigate({
        moduleName: "pages/importation/importation",
        animated: true,
        transition: {
            name: "slideLeft",
            duration: 350
        }
    });
}
