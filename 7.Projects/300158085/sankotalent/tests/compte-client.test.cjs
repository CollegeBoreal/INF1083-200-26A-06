// Compte « client » (particulier, migrations 0060-0061) : ce qu'il voit dans Mon espace.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const ts = require('typescript')
const source = fs.readFileSync(path.join(__dirname, '../src/app/shared/acces.ts'), 'utf8')
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, experimentalDecorators: true } }).outputText
const A = {}
Function('require', 'exports', code)(() => ({ Injectable: () => (c) => c }), A)

const client = { typeCompte: 'client', roles: ['client'] }
const talent = { typeCompte: 'talent', roles: ['candidat'] }

test('un client n’est ni professionnel, ni étudiant, ni entreprise', () => {
  assert.deepEqual([...A.profilsDe(client)], ['client'])
  assert.deepEqual([...A.profilsDe({ typeCompte: 'client', roles: [] })], ['client'])
  assert.ok(!A.profilsDe(talent).has('client'))
})

test('le client voit ses demandes de service, les fiches et l’aide ; pas les examens ni le travail', () => {
  for (const page of ['demandes-service', 'profil-voir', 'notifications', 'assistance', 'recus']) assert.equal(A.peutVoir(client, page), true, page)
  for (const page of ['examens', 'mon-travail', 'profil-pro', 'documents', 'demandes', 'finances']) assert.equal(A.peutVoir(client, page), false, page)
  assert.equal(A.peutVoir(talent, 'demandes-service'), true) // le professionnel reçoit les demandes
})

test('équipe d’entreprise : comptes entreprise et talent ; ni client ni étudiant', () => {
  assert.equal(A.peutVoir(talent, 'equipe'), true)
  assert.equal(A.peutVoir({ typeCompte: 'entreprise', roles: ['entreprise'] }, 'equipe'), true)
  assert.equal(A.peutVoir(client, 'equipe'), false)
  assert.equal(A.peutVoir({ typeCompte: 'apprenant', roles: ['etudiant'] }, 'equipe'), false)
})
