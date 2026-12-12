'use strict';

// Vérifications locales sans téléphone : les API natives et HTTP sont simulées.
// Aucun favori réel ni fichier de l'application n'est modifié par ce script.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const { BehaviorSubject, Observable, Subject, firstValueFrom } = require('rxjs');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const plain = value => JSON.parse(JSON.stringify(value));
const disk = new Map([['unrelated-setting', 'preserved']]);
const requests = [];
const modules = new Map();
const cleanup = [];
let dialogChoice = 'Annuler';
const storageKey = 'canaripassion.favoriteIds';
const nativeSettings = {
  getString(key, fallback) {
    if (!disk.has(key)) return fallback;
    if (typeof disk.get(key) !== 'string') throw Error('Invalid native storage type');
    return disk.get(key);
  },
  setString(key, value) {
    assert.equal(typeof value, 'string');
    disk.set(key, value);
  },
};

function load(file) {
  const filename = path.resolve(root, file);
  if (modules.has(filename)) return modules.get(filename);
  const exports = {};
  modules.set(filename, exports);
  const result = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      experimentalDecorators: true,
    },
  });
  vm.runInNewContext(result.outputText, {
    exports,
    console: { ...console, log() {}, warn() {} },
    require(name) {
      if (name === '@angular/core') return {
        Injectable: () => type => type,
        Component: () => type => type,
        ViewChild: () => () => {},
      };
      if (name === '@nativescript/core') return { ApplicationSettings: nativeSettings };
      if (name === '@nativescript/core/ui/dialogs') return {
        action: () => Promise.resolve(dialogChoice),
      };
      if (name === '@angular/common/http' || name === '@angular/router' ||
          name === '@nativescript/angular') return {};
      if (name.startsWith('.')) return load(path.resolve(path.dirname(filename), name + '.ts'));
      return require(name);
    },
  }, { filename });
  return exports;
}

function filesUnder(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const filename = path.join(directory, entry.name);
    return entry.isDirectory() ? filesUnder(filename) : [filename];
  });
}

function checkModules() {
  const declarations = new Map();
  const components = [];
  for (const file of filesUnder(path.join(root, 'src/app')).filter(file => file.endsWith('.ts'))) {
    const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    for (const node of source.statements.filter(ts.isClassDeclaration)) {
      for (const decorator of ts.getDecorators(node) || []) {
        const call = decorator.expression;
        if (!ts.isCallExpression(call)) continue;
        const kind = call.expression.getText(source);
        const metadata = call.arguments[0];
        if (!metadata || !ts.isObjectLiteralExpression(metadata)) continue;
        if (kind === 'Component') {
          const standalone = metadata.properties.find(property => property.name?.getText(source) === 'standalone');
          assert.equal(standalone?.initializer?.kind, ts.SyntaxKind.FalseKeyword, node.name.text);
          components.push(node.name.text);
        }
        if (kind === 'NgModule') {
          const declared = metadata.properties.find(property => property.name?.getText(source) === 'declarations');
          for (const item of declared?.initializer?.elements || []) {
            const name = item.getText(source);
            assert.ok(!declarations.has(name), 'Duplicate declaration: ' + name);
            declarations.set(name, file);
          }
        }
      }
    }
  }
  for (const component of components) assert.ok(declarations.has(component), component);
  return components.length;
}

function contrast(first, second) {
  const luminance = hex => {
    const channels = hex.match(/[a-f\d]{2}/gi).map(value => parseInt(value, 16) / 255);
    const linear = channels.map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  };
  const a = luminance(first), b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

async function main() {
  const { ApicallService } = load('src/app/shared/apicall.service.ts');
  const api = new ApicallService({ get(url) {
    assert.equal(url, 'https://api.gbif.org/v1/species/match?name=Serinus%20canaria');
    const request = { response: new Subject(), cancelled: false };
    requests.push(request);
    return new Observable(subscriber => {
      const subscription = request.response.subscribe(subscriber);
      return () => { request.cancelled = true; subscription.unsubscribe(); };
    });
  } });
  const races = await firstValueFrom(api.getCanaris());
  assert.equal(races.length, 25);
  assert.equal(new Set(races.map(race => race.id)).size, 25);
  assert.equal(fs.readdirSync(path.join(root, 'src/assets/canaris')).length, 25);
  for (const race of races) {
    assert.ok(fs.existsSync(path.join(root, race.image.replace('~/', 'src/'))), race.nom);
    assert.deepEqual(plain(await firstValueFrom(api.getCanariById(race.id))), plain(race));
  }
  assert.equal(await firstValueFrom(api.getCanariById(999)), undefined);
  const copies = await firstValueFrom(api.getCanaris());
  copies[0].nom = 'External mutation';
  assert.equal((await firstValueFrom(api.getCanariById(races[0].id))).nom, races[0].nom);

  const searches = [
    [{}, 25], [{ nom: 'frise' }, 3], [{ nom: 'FRIS\u00c9' }, 3],
    [{ origine: 'italie' }, 2], [{ origine: 'ECOSSE' }, 2],
    [{ categorie: 'chant' }, 3], [{ categorie: 'FRISE' }, 5],
    [{ couleur: 'jaune' }, 19], [{ couleur: 'dore' }, 1],
    [{ categorie: 'frise', origine: 'italie' }, 2],
    [{ categorie: 'chant', origine: 'espagne' }, 1],
    [{ nom: 'frise', categorie: 'frise' }, 3],
    [{ origine: 'angleterre', couleur: 'jaune' }, 4],
    [{ nom: 'GIBBER', origine: 'Italie', categorie: 'FRISE', couleur: 'JAUNE' }, 1],
    [{ origine: 'italie', categorie: 'chant' }, 0], [{ nom: 'inexistant' }, 0],
  ];
  for (const [criteria, count] of searches) {
    assert.equal((await firstValueFrom(api.searchCanaris(criteria))).length, count, JSON.stringify(criteria));
  }
  assert.equal((await firstValueFrom(api.searchCanariByName('frise'))).length, 3);
  assert.equal(requests.length, 0, 'Local data must not call HTTP');

  const { FavoritesService } = load('src/app/shared/favorites.service.ts');
  for (const [stored, expected] of [
    ['[1,1,2,999,"3",null,true,1.5,-1]', [1, 2]],
    ['invalid JSON', []], ['{}', []], ['null', []], [42, []],
  ]) {
    disk.set(storageKey, stored);
    const recovered = new FavoritesService(api);
    assert.deepEqual(plain(await firstValueFrom(recovered.favoriteIds$)), expected);
    assert.deepEqual(JSON.parse(disk.get(storageKey)), expected);
  }
  disk.set(storageKey, '[]');
  const favorites = new FavoritesService(api);

  await import('@angular/compiler');
  const { createUrlTreeFromSnapshot, DefaultUrlSerializer, UrlSegment } = await import('@angular/router');
  const snapshot = { url: [], outlet: 'primary', children: [] };
  snapshot.root = snapshot;
  const pages = {};
  for (const [outlet, base] of [['homeTab', 'home'], ['browseTab', 'browse'], ['searchTab', 'search'], ['favoritesTab', 'favorites']]) {
    const parent = { url: [new UrlSegment(base, {})], outlet, children: [], root: snapshot };
    const empty = { url: [], outlet: 'primary', children: [], root: snapshot };
    const page = { url: [new UrlSegment('default', {})], outlet: 'primary', children: [], root: snapshot };
    parent.children.push(empty); empty.children.push(page); snapshot.children.push(parent); pages[outlet] = page;
  }
  const serializer = new DefaultUrlSerializer();
  const navigations = [];
  const router = {
    router: { routerState: { root: snapshot } },
    async navigate(commands, options) {
      assert.equal(options.relativeTo, snapshot);
      const tree = createUrlTreeFromSnapshot(snapshot, commands);
      for (const child of snapshot.children) assert.ok(tree.root.children[child.outlet], child.outlet);
      const nextUrl = serializer.serialize(tree);
      const previousUrl = serializer.serialize(createUrlTreeFromSnapshot(snapshot, []));
      const outlets = commands[0].outlets;
      for (const [outlet, segments] of Object.entries(outlets)) {
        pages[outlet].url = segments.slice(1).map(segment => new UrlSegment(String(segment), {}));
      }
      navigations.push({ commands: plain(commands), options, url: nextUrl });
      return nextUrl !== previousUrl;
    },
    canGoBack(options) { assert.deepEqual(plain(options), { outlets: ['browseTab'] }); return true; },
    back(options) { assert.deepEqual(plain(options), { outlets: ['browseTab'] }); },
  };
  const { NavigationService } = load('src/app/shared/navigation.service.ts');
  const navigation = new NavigationService(router);
  assert.equal(await firstValueFrom(navigation.selectedIndex$), 0);
  const tabNames = ['accueil', 'catalogue', 'recherche', 'favoris'];
  for (let index = 0; index < tabNames.length; index++) {
    await navigation.openTab(tabNames[index]);
    assert.equal(await firstValueFrom(navigation.selectedIndex$), index);
  }
  for (const race of races) {
    await navigation.openCanari(race.id);
    assert.equal(await firstValueFrom(navigation.selectedIndex$), 1);
    assert.deepEqual(navigations.at(-2).commands, [{ outlets: { browseTab: ['browse', 'default'] } }]);
    assert.deepEqual(navigations.at(-1).commands, [{ outlets: { browseTab: ['browse', 'canari', race.id] } }]);
    assert.ok(navigations.at(-1).url.includes('searchTab:search/default'));
    assert.ok(navigations.at(-1).url.includes('homeTab:home/default'));
    assert.ok(navigations.at(-1).url.includes('favoritesTab:favorites/default'));
  }
  const navigationCount = navigations.length;
  assert.equal(await navigation.openCanari(-1), false);
  assert.equal(navigations.length, navigationCount);

  const { HomeComponent } = load('src/app/home/home.component.ts');
  const { FavoritesComponent } = load('src/app/favorites/favorites.component.ts');
  const { CanariDetailComponent } = load('src/app/browse/canari-detail/canari-detail.component.ts');
  const { AppComponent } = load('src/app/app.component.ts');
  const app = new AppComponent(favorites, navigation);
  app.onTabChanged({ newIndex: 3 });
  assert.equal(await firstValueFrom(navigation.selectedIndex$), 3);
  app.onTabChanged({ newIndex: -1 }); app.onTabChanged({});
  assert.equal(await firstValueFrom(navigation.selectedIndex$), 3);
  const home = new HomeComponent(api, favorites, navigation);
  const favoritesPage = new FavoritesComponent(api, favorites);
  const params = new BehaviorSubject({ get: () => '1' });
  const detail = new CanariDetailComponent(api, { paramMap: params, root: snapshot }, router, favorites);
  let homeState, favoriteList, detailState;
  cleanup.push(home.accueil$.subscribe(value => homeState = value));
  cleanup.push(favoritesPage.canarisFavoris$.subscribe(value => favoriteList = value));
  cleanup.push(detail.detail$.subscribe(value => detailState = value));
  assert.equal(homeState.totalRaces, 25); assert.equal(homeState.totalFavoris, 0);
  assert.ok(races.some(race => race.id === homeState.raceDecouverte.id));
  assert.ok(fs.existsSync(path.join(root, homeState.imageBienvenue.replace('~/', 'src/'))));
  for (const [index, race] of races.entries()) {
    params.next({ get: () => String(race.id) });
    assert.equal(detailState.canari.id, race.id); assert.equal(detailState.isFavorite, false);
    detail.onToggleFavorite(race.id); favorites.addFavorite(race.id);
    assert.equal(detailState.isFavorite, true);
    assert.equal(homeState.totalFavoris, index + 1); assert.equal(favoriteList.length, index + 1);
  }
  const ids = await firstValueFrom(favorites.favoriteIds$);
  assert.equal(ids.length, 25); assert.ok(Object.isFrozen(ids));
  assert.equal((await firstValueFrom(new FavoritesService(api).favoriteIds$)).length, 25);
  for (const race of races) favoritesPage.retirerFavori(race.id);
  assert.equal(homeState.totalFavoris, 0); assert.equal(favoriteList.length, 0); assert.equal(detailState.isFavorite, false);
  assert.deepEqual(plain(await firstValueFrom(new FavoritesService(api).favoriteIds$)), []);
  assert.equal(disk.get('unrelated-setting'), 'preserved');
  detail.onRetourCatalogue();
  params.next({ get: () => '999' }); assert.equal(detailState.canari, undefined);

  const { SearchComponent } = load('src/app/search/search.component.ts');
  let changeCount = 0;
  const search = new SearchComponent(api, { detectChanges() { changeCount++; } }, navigation);
  cleanup.push({ unsubscribe: () => search.ngOnDestroy() });
  search.ngOnInit(); assert.equal(search.canaris.length, 25);
  const field = { text: '', dismissSoftInput() {} }; search.champRecherche = { nativeElement: field };
  dialogChoice = 'Fris\u00e9'; await search.choisirFiltre('categorie');
  dialogChoice = 'Italie'; await search.choisirFiltre('origine');
  const oldRequest = requests.at(-1);
  search.searchCanari(); assert.equal(search.canaris.length, 2); assert.equal(oldRequest.cancelled, true);
  dialogChoice = 'Annuler'; await search.choisirFiltre('categorie'); assert.equal(search.categorie, 'Fris\u00e9');
  requests.at(-1).response.next({ canonicalName: 'Serinus canaria', matchType: 'EXACT' }); requests.at(-1).response.complete();
  assert.equal(search.nomScientifique, 'Esp\u00e8ce (GBIF) : Serinus canaria');
  dialogChoice = 'Jaune'; await search.choisirFiltre('couleur');
  field.text = 'ancien nom'; search.reinitialiser();
  assert.equal(field.text, ''); assert.equal(search.nom, ''); assert.equal(search.origine, '');
  assert.equal(search.categorie, ''); assert.equal(search.couleur, ''); assert.equal(search.canaris.length, 25);
  requests.at(-1).response.error(Error('Offline'));
  assert.equal(search.canaris.length, 25); assert.equal(search.nomScientifique, '');
  field.text = 'inexistant'; search.searchCanari(); assert.equal(search.canaris.length, 0); assert.ok(search.message);
  const counter = read('src/app/search/search.component.html').match(/\[text\]="(canaris.length[^\"]+)"/)[1];
  for (const count of [0, 1, 2, 25]) {
    assert.equal(vm.runInNewContext(counter, { canaris: Array(count) }), count + (count === 1 ? ' r\u00e9sultat' : ' r\u00e9sultats'));
  }
  search.reinitialiser();
  const activeRequest = requests.at(-1);
  search.ngOnDestroy();
  assert.equal(activeRequest.cancelled, true);
  const changesAtDestruction = changeCount;
  activeRequest.response.next({ canonicalName: 'obsolete', matchType: 'EXACT' });
  assert.equal(changeCount, changesAtDestruction);

  const markup = read('src/app/app.component.html');
  assert.deepEqual([...markup.matchAll(/title:\s*'([^']+)'/g)].map(match => match[1]), ['Accueil', 'Catalogue', 'Recherche', 'Favoris']);
  assert.deepEqual([...markup.matchAll(/page-router-outlet name="([^"]+)"/g)].map(match => match[1]), ['homeTab', 'browseTab', 'searchTab', 'favoritesTab']);
  const redirect = read('src/app/app-routing.module.ts').match(/redirectTo:\s*'([^']+)'/)[1];
  assert.equal(Object.keys(serializer.parse(redirect).root.children).length, 4);
  const colors = Object.fromEntries(['tabTextColor', 'selectedTabTextColor', 'tabBackgroundColor'].map(name => [name, markup.match(new RegExp(name + '="(#[A-Fa-f0-9]+)"'))[1]]));
  const inactiveContrast = contrast(colors.tabTextColor, colors.tabBackgroundColor);
  const activeContrast = contrast(colors.selectedTabTextColor, colors.tabBackgroundColor);
  assert.ok(inactiveContrast >= 4.5); assert.ok(activeContrast >= 4.5);
  const componentCount = checkModules();
  const cssFiles = filesUnder(path.join(root, 'src')).filter(file => file.endsWith('.css'));
  for (const file of cssFiles) require('postcss').parse(fs.readFileSync(file, 'utf8'), { from: file });
  const sass = require('sass');
  for (const file of ['src/app.android.scss', 'src/app.ios.scss']) {
    sass.compile(path.join(root, file), { loadPaths: [path.join(root, 'src'), path.join(root, 'node_modules')], logger: { warn() {}, debug() {} } });
  }
  console.log(JSON.stringify({
    status: 'OK', races: races.length, photos: 25, searchCases: searches.length,
    componentsDeclaredOnce: componentCount, tabs: 4,
    tabContrast: { inactive: inactiveContrast.toFixed(2), active: activeContrast.toFixed(2) },
    checks: ['home counters', 'real featured race', '25 detail routes', 'favorite synchronization',
      'simulated save/reload and invalid storage', 'native tab event', 'advanced search and reset',
      'simulated GBIF success/offline', 'CSS and Android/iOS SCSS'],
  }, null, 2));
}

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => {
  for (const item of cleanup) item.unsubscribe();
});
