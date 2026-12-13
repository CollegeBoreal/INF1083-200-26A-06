// Relevés hebdomadaires, fiches mensuelles, rectificatifs et journal des consultations (section 45, migration 0052).
// Même technique que vues-profil : TypeScript transpilé, seules les dépendances natives et réseau sont simulées.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const ts = require('typescript')
function charger(fichier, deps = {}) {
  const source = fs.readFileSync(path.join(__dirname, '../src/app', fichier), 'utf8')
  const code = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, experimentalDecorators: true,
  }}).outputText
  const exports = {}
  const core = { ChangeDetectionStrategy: { OnPush: 0, Eager: 1 }, Component: () => c => c, Injectable: () => c => c, Input: () => () => {} }
  Function('require','exports',code)(id => id === '@angular/core' ? core : (deps[id] || {}), exports)
  return exports
}
// Module de formats réel (dates et montants sans Intl, comme sur le téléphone)
const FORMATS = {}
Function('require', 'exports', ts.transpileModule(fs.readFileSync(path.join(__dirname, '../src/app/shared/formats.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(() => ({}), FORMATS)
const paie = charger('shared/paiements.service.ts', { '@nativescript/core': { ImageSource: {} }, 'qrcode-generator': () => ({}), './formats': FORMATS })

const r = (id, fiche, remplace, net) => ({ id, publicId: 'ST-RCT-' + id, ficheId: fiche, remplaceId: remplace, net, devise: 'USD' })

test('rectificatif en vigueur : le dernier de la chaîne, jamais celui d’une autre fiche', () => {
  const chaine = [r('1', 'F2', null, 170), r('2', 'F2', '1', 180), r('3', 'F9', null, 10)]
  assert.equal(paie.rectificatifEnVigueur('F2', chaine).id, '2')
  assert.equal(paie.rectificatifEnVigueur('F9', chaine).id, '3')
  assert.equal(paie.rectificatifEnVigueur('F1', chaine), null)
  // l'ordre de lecture ne change rien
  assert.equal(paie.rectificatifEnVigueur('F2', [chaine[1], chaine[0]]).id, '2')
})

test('libellés de période : semaine ISO et mois, en français et en anglais', () => {
  assert.equal(paie.libellePeriode('2026-S49', 'fr'), 'Semaine 49 · 2026')
  assert.equal(paie.libellePeriode('2026-S01', 'en'), 'Week 1 · 2026')
  assert.match(paie.libellePeriode('2026-11', 'fr'), /novembre 2026/)
  assert.match(paie.libellePeriode('2026-11', 'en'), /November 2026/)
  assert.equal(paie.libellePeriode('inconnu', 'fr'), 'inconnu')
})

test('service : périodes et journal passent par les fonctions du serveur, montants convertis en nombres', async () => {
  const appels = []
  const cs = {
    rpc: async (f, p) => {
      appels.push([f, p])
      return f === 'pay_period_statements'
        ? { periodes: [{ periode: '2026-S49', debut: '2026-11-30', fin: '2026-12-06', devise: 'USD', documents: 2, rectifies: 1,
            brut: '310.00', commission: '45.00', frais: '2.50', net: '262.50',
            detail: [{ document: 'ST-RCT-1', origine: 'ST-PAY-2', rectifie: true, date: '2026-12-02T11:00', net: '180.00' }] }] }
        : null
    },
    lire: async () => [],
  }
  const s = new paie.PaiementsService(cs)
  const p = await s.periodes('semaine')
  assert.equal(p[0].net, 262.5)
  assert.equal(p[0].detail[0].net, 180)
  assert.equal(p[0].detail[0].rectifie, true)
  await s.journaliser('releve', 'ST-PAY-1')
  assert.deepEqual(appels[0], ['pay_period_statements', { p_periode: 'semaine' }])
  assert.deepEqual(appels[1], ['log_pay_document_access', { p_type: 'releve', p_ref: 'ST-PAY-1', p_action: 'consultation' }])
})
