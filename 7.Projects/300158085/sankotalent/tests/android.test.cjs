// Android, premier essai sur émulateur (13 déc.) : la compilation échouait (fusion du manifeste) ;
// barre d'onglets trop grande ; ombre grise autour des boutons transparents.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const lire = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')

test('manifeste : sauvegarde Android désactivée, et cette valeur l’emporte sur celle des bibliothèques', () => {
  const m = lire('App_Resources/Android/src/main/AndroidManifest.xml')
  assert.match(m, /xmlns:tools="http:\/\/schemas\.android\.com\/tools"/)
  assert.match(m, /android:allowBackup="false"\s+tools:replace="android:allowBackup"/)
})

test('barre d’onglets : icône dessinée en 24, texte Android remis à 12 ; boutons secondaires sans ombre', () => {
  assert.match(lire('src/app/app.component.ts'), /if \(isAndroid\) \(item as any\)\.nativeViewProtected\?\.setTextSize\(12\)/)
  assert.match(lire('src/app.android.scss'), /\.bouton-secondaire, \.formateur-bouton \{ android-elevation: 0;/)
})

test('css-what forcé en 8.1.0 (failles GHSA-4x64-245j-54h4, 2xp8-p559-r942, 9j36-46c5-8qff corrigées) ; accord de Kevin du 13 déc.', () => {
  const p = JSON.parse(lire('package.json'))
  assert.equal(p.overrides['css-what'], '8.1.0')
  assert.equal(JSON.parse(lire('node_modules/css-what/package.json')).version, '8.1.0')
})
