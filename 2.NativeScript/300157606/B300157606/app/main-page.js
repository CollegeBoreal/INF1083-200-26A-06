import { createViewModel } from './main-view-model';

export function onNavigatingTo(args) {
    const page = args.object;
    page.bindingContext = createViewModel();
}

export function onItemTap(args) {
    const listView = args.object;
    const item = listView.items[args.index];

    listView.page.frame.navigate({
        moduleName: "details-page",
        context: item
    });
}