// Vérification du compte (section 23) : après l'inscription ou un refus « adresse non confirmée »,
// l'écran propose de renvoyer le courriel de confirmation (Supabase Auth POST /resend, type signup).
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const lire = (f) => fs.readFileSync(path.join(__dirname, '../src/app', f), 'utf8')

test('le service renvoie le courriel de confirmation (type signup, anti-robots)', () => {
  const s = lire('shared/compte.service.ts')
  const m = s.match(/async renvoyerConfirmation\([^)]*\)[^{]*\{([\s\S]*?)\n  \}/)
  assert.ok(m, 'renvoyerConfirmation absente')
  assert.match(m[1], /'\/auth\/v1\/resend'/)
  assert.match(m[1], /type: 'signup'/)
  assert.match(m[1], /this\.securite\(captcha\)/)
})

test('l’écran garde l’adresse à confirmer et propose le renvoi', () => {
  const ts = lire('search/search.component.ts')
  assert.match(ts, /this\.courrielAConfirmer = /)
  assert.match(ts, /compte\.erreur\.nonConfirme/)
  const html = lire('search/search.component.html')
  assert.match(html, /\*ngIf="courrielAConfirmer[^"]*"[\s\S]*?renvoyerConfirmation\(\)/)
  const l = lire('shared/langue.service.ts')
  for (const k of ['compte.renvoyer', 'compte.renvoye']) assert.ok(l.includes(`'${k}'`), k)
})
