// Profil (migration 0057) : liens GitHub, LinkedIn, portfolio ; langues ; projets réalisés.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const ts = require('typescript')
const source = fs.readFileSync(path.join(__dirname, '../src/app/shared/profil-liens.ts'), 'utf8')
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
const P = {}
Function('require', 'exports', code)(() => ({}), P)

// Mêmes expressions que les contraintes du serveur (candidate_profiles, 0001)
const serveur = {
  github: /^https:\/\/github\.com\//,
  linkedin: /^https:\/\/([a-z]+\.)?linkedin\.com\//,
  portfolio: /^https:\/\//,
}

test('GitHub : nom seul, @nom, adresse courte ou complète', () => {
  for (const s of ['kevinmayele', '@kevinmayele', 'github.com/kevinmayele', 'http://www.github.com/kevinmayele', 'https://GitHub.com/kevinmayele'])
    assert.equal(P.normaliserLien('github', s), 'https://github.com/kevinmayele', s)
})

test('LinkedIn : adresse courte complétée, sous-domaine gardé', () => {
  assert.equal(P.normaliserLien('linkedin', 'linkedin.com/in/kevin'), 'https://www.linkedin.com/in/kevin')
  assert.equal(P.normaliserLien('linkedin', 'https://ca.linkedin.com/in/kevin'), 'https://ca.linkedin.com/in/kevin')
})

test('chaque lien accepté respecte la contrainte du serveur', () => {
  const cas = { github: ['x', 'github.com/a/b'], linkedin: ['linkedin.com/in/a', 'www.linkedin.com/company/b'], portfolio: ['kevin.dev', 'https://site.cd/p'] }
  for (const [t, liste] of Object.entries(cas)) for (const s of liste) assert.match(P.normaliserLien(t, s), serveur[t], s)
})

test('liens refusés ; champ vide = aucun lien', () => {
  assert.equal(P.normaliserLien('github', '  '), null)
  for (const [t, s] of [['github', 'gitlab.com/x'], ['linkedin', 'facebook.com/x'], ['linkedin', 'linkedin.com.faux.cd/in/x'], ['portfolio', 'pas un lien'], ['portfolio', 'https://localhost']])
    assert.throws(() => P.normaliserLien(t, s), /profilPro.lienInvalide/, s)
})

test('langues : séparées, sans doublon, majuscule, 10 au plus', () => {
  assert.deepEqual(P.lireLangues('français, Lingala ; anglais\nFrançais, , swahili'), ['Français', 'Lingala', 'Anglais', 'Swahili'])
  assert.equal(P.lireLangues(Array.from({ length: 14 }, (_, i) => 'l' + i).join(',')).length, 10)
  assert.deepEqual(P.lireLangues(''), [])
})

test('projet : titre 3 à 120, année plausible, lien https', () => {
  assert.deepEqual(P.validerProjet({ titre: '  Réseau du lycée ', lien: 'site.cd/reseau', annee: '2025' }, 2026),
    { titre: 'Réseau du lycée', description: null, lien: 'https://site.cd/reseau', annee: 2025 })
  assert.throws(() => P.validerProjet({ titre: 'ab' }), /titreInvalide/)
  assert.throws(() => P.validerProjet({ titre: 'Projet', annee: '1975' }), /anneeInvalide/)
  assert.throws(() => P.validerProjet({ titre: 'Projet', annee: '2030' }, 2026), /anneeInvalide/)
  assert.throws(() => P.validerProjet({ titre: 'Projet', description: 'x'.repeat(2001) }), /descriptionLongue/)
})

test('image de projet : dans le dossier de l’utilisateur, JPEG ; identifiant douteux refusé', () => {
  const u = '1b4e28ba-2fa1-11d2-883f-0016d3cca427'
  assert.equal(P.cheminImageProjet(u, 1765550000000), `${u}/projet-1765550000000.jpg`)
  assert.equal(P.IMAGE_PROJET_MAX, 5 * 1024 * 1024)
  for (const x of ['', '../autre', 'abc']) assert.throws(() => P.cheminImageProjet(x, 1), /imageInvalide/)
})

test('signalement : motif du serveur obligatoire, explications de 10 à 2000 caractères', () => {
  assert.deepEqual(P.validerSignalement('arnaque', '  Demande un paiement en espèces  '), { motif: 'arnaque', details: 'Demande un paiement en espèces' })
  assert.deepEqual([...P.MOTIFS_SIGNALEMENT], ['faux_profil', 'usurpation', 'faux_diplome', 'contenu_inapproprie', 'arnaque', 'autre'])
  assert.throws(() => P.validerSignalement('', 'assez long texte'), /motifRequis/)
  assert.throws(() => P.validerSignalement('spam', 'assez long texte'), /motifRequis/)
  assert.throws(() => P.validerSignalement('autre', 'court'), /detailsLongueur/)
  assert.throws(() => P.validerSignalement('autre', 'x'.repeat(2001)), /detailsLongueur/)
})
