export function onNavigatingTo(args) {
    const page = args.object;
    page.bindingContext = page.navigationContext;
}

export function onBackTap(args) {
    const button = args.object;
    button.page.frame.goBack();
}