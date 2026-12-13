// Migration 0064 : nombre de missions et lien de présentation vidéo sur la fiche professionnelle.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const lire = (f) => fs.readFileSync(path.join(__dirname, '../src/app', f), 'utf8')
const P = {}
Function('require', 'exports', ts.transpileModule(lire('shared/profil-liens.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(() => ({}), P)

test('vidéo : YouTube et Vimeo acceptés (règle du serveur), le reste refusé', () => {
  assert.equal(P.normaliserLien('video', 'youtu.be/abc123'), 'https://youtu.be/abc123')
  assert.equal(P.normaliserLien('video', 'https://www.youtube.com/watch?v=abc'), 'https://www.youtube.com/watch?v=abc')
  assert.equal(P.normaliserLien('video', 'm.youtube.com/watch?v=abc'), 'https://m.youtube.com/watch?v=abc')
  assert.equal(P.normaliserLien('video', 'http://vimeo.com/123'), 'https://vimeo.com/123')
  assert.equal(P.normaliserLien('video', 'https://player.vimeo.com/video/1'), 'https://player.vimeo.com/video/1')
  assert.equal(P.normaliserLien('video', ''), null)
  for (const x of ['https://dailymotion.com/v', 'https://youtube.com.evil.cd/x', 'https://vimeo.com/' + 'a'.repeat(300)])
    assert.throws(() => P.normaliserLien('video', x), /profilPro\.lienInvalide/, x)
})

test('fiche : missions et vidéo lues, enregistrées et affichées', () => {
  const s = lire('shared/profil-pro.service.ts')
  assert.match(s, /video: p\.liens\?\.video \|\| null/)
  assert.match(s, /missions: p\.missions \?\? null/)
  assert.match(s, /video_url: string \| null/)
  const c = lire('search/espace/profil-pro.component.ts')
  assert.match(c, /video_url: normaliserLien\('video', this\.video\)/)
  const h = lire('search/espace/profil-pro.component.html')
  assert.match(h, /\*ngIf="p\.liens\.video"/)
  assert.match(h, /p\.missions/)
  const l = lire('shared/langue.service.ts')
  for (const k of ['profilPro.missions', 'profilPro.video', 'profilPro.video.ex']) assert.ok(l.includes(`'${k}'`), k)
})
