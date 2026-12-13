// Badges révoqués et expirés (serveur 0066) : ni code ni export, mention « Révoqué le … » ou « Expiré ».
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const lire = (f) => fs.readFileSync(path.join(__dirname, '../src/app', f), 'utf8')
const E = {}
Function('require', 'exports', ts.transpileModule(lire('shared/etat-badge.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(() => ({}), E)

test('état : révoqué l’emporte, puis expiré, sinon valide', () => {
  const now = new Date('2026-12-12T12:00:00Z')
  assert.equal(E.etatBadge({}, now), 'valide')
  assert.equal(E.etatBadge({ expire_le: '2027-01-01T00:00:00Z' }, now), 'valide')
  assert.equal(E.etatBadge({ expire_le: '2026-12-01T00:00:00Z' }, now), 'expire')
  assert.equal(E.etatBadge({ revoque_le: '2026-12-10', expire_le: '2026-12-01T00:00:00Z' }, now), 'revoque')
})

test('motif : les cinq motifs du serveur sont traduits, un inconnu devient « autre »', () => {
  const langue = lire('shared/langue.service.ts')
  for (const m of E.MOTIFS_REVOCATION) assert.match(langue, new RegExp(`'badges\\.motif\\.${m}'`))
  assert.equal(E.cleMotif('usurpation'), 'badges.motif.usurpation')
  assert.equal(E.cleMotif('nimporte'), 'badges.motif.autre')
  assert.equal(E.cleMotif(null), 'badges.motif.autre')
})

test('écran Badges : code, vérification et export seulement pour un badge valide', () => {
  const html = lire('search/espace/badges.component.html')
  assert.match(html, /\*ngIf="b\.etat === 'valide'" \[text\]="l\.t\('badges\.code'\)/)
  assert.match(html, /\*ngIf="b\.etat === 'valide'" \[text\]="l\.t\('badges\.verifier'\)/)
  assert.match(html, /\*ngIf="b\.numero && b\.etat === 'valide'" \[text\]="l\.t\('badges\.ob3\.exporter'\)/)
  assert.match(html, /mention\(b\)/)
})

test('les badges révoqués viennent de pro_profile (ils quittent badge_awards)', () => {
  const s = lire('shared/espace.service.ts')
  assert.match(s, /expires_at/)
  assert.match(s, /rpc\('pro_profile'/)
  assert.match(s, /revoque_le/)
})

test('fiche et CV : pas de code ni de LinkedIn pour un badge révoqué ou expiré', () => {
  const html = lire('search/espace/profil-pro.component.html')
  assert.match(html, /etatBadge\(b\) === 'valide'/)
  const s = lire('shared/profil-pro.service.ts')
  assert.match(s, /etatBadge\(b\) !== 'revoque'/)
})

test('date JJ/MM/AAAA, sans dépendre de toLocaleDateString', () => {
  assert.equal(E.jourBadge('2026-12-02T15:00:00'), '02/12/2026')
  assert.equal(E.jourBadge('pas une date'), 'pas une date')
})

// Serveur 0067 (décision de Kevin du 13 déc.) : niveaux valables 3 ans, renouvellement en repassant l'examen,
// rappels à 90 puis 30 jours ; une vraie certification affiche « Expirée » une fois sa date passée.
test('renouvellement : proposé dans les 90 jours avant l’expiration, et après', () => {
  const now = new Date('2026-12-12T12:00:00Z')
  assert.equal(E.aRenouveler(null, now), false)
  assert.equal(E.aRenouveler('2027-06-01T00:00:00Z', now), false)
  assert.equal(E.aRenouveler('2027-03-01T00:00:00Z', now), true)
  assert.equal(E.aRenouveler('2026-11-01T00:00:00Z', now), true)
})

test('certification : expirée seulement si sa date est passée', () => {
  const now = new Date('2026-12-12T12:00:00Z')
  assert.equal(E.certificationExpiree({}, now), false)
  assert.equal(E.certificationExpiree({ expire_le: '2027-01-01' }, now), false)
  assert.equal(E.certificationExpiree({ expire_le: '2026-12-01' }, now), true)
})

test('écrans : validité et renouvellement des badges, expiration des certifications', () => {
  const html = lire('search/espace/badges.component.html')
  assert.match(html, /validite\(b\)/)
  assert.match(lire('search/espace/badges.component.ts'), /badges\.valideJusqua/)
  assert.match(html, /aRenouveler\(b\)[^"]*" \[text\]="l\.t\('badges\.renouveler'\)"[^>]*\[nsRouterLink\]="\['\.\.\/examens'\]"/)
  const fiche = lire('search/espace/profil-pro.component.html')
  assert.match(fiche, /c\.expire_le/)
  assert.match(fiche, /expirationCertification\(c\)/)
  assert.match(lire('search/espace/profil-pro.component.ts'), /profilPro\.certExpiree/)
  const langue = lire('shared/langue.service.ts')
  for (const k of ['badges.valideJusqua', 'badges.renouveler', 'profilPro.certExpire', 'profilPro.certExpiree']) assert.match(langue, new RegExp(`'${k.replace('.', '\\.')}'`))
})
