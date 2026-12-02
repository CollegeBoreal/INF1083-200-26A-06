// =====================================================================
// Moteur de simulation Cisco IOS de SankoTalent (laboratoires pratiques, section 13)
//
// Une SIMULATION : aucune commande n'est exécutée sur une vraie machine ni sur le serveur.
// Le même fichier sert à deux endroits, qui doivent rester IDENTIQUES :
//   - projet serveur, functions/_shared/moteur-ios.ts   (correction au serveur)
//   - sankotalent/src/app/shared/labo/moteur-ios.ts           (terminal de l'application)
// Le serveur rejoue la liste des commandes depuis l'état initial : la note ne dépend
// que des commandes tapées, jamais d'un résultat envoyé par l'application.
// =====================================================================

export interface InterfaceIos {
  nom: string
  ip?: string
  masque?: string
  up: boolean
  description?: string
  mode?: 'access' | 'trunk'
  vlan?: number
}

export interface EtatIos {
  appareil: 'routeur' | 'commutateur'
  hostname: string
  interfaces: Record<string, InterfaceIos>
  vlans: Record<string, string>
  routes: { reseau: string; masque: string; via: string }[]
  secret: boolean
  chiffrement: boolean
  banniere: string
  console: { mdp: boolean; login: boolean }
  vty: { mdp: boolean; login: boolean; ssh: boolean }
  hotes: string[]      // machines présentes sur les réseaux directement connectés
  distants: string[]   // machines joignables au-delà d'un routeur voisin
  version: number      // nombre de modifications de la configuration en cours
  sauvegardee: number  // version enregistrée par « copy run start » / « write memory »
}

export interface SessionIos {
  etat: EtatIos
  mode: 'user' | 'priv' | 'config' | 'if' | 'vlan' | 'line'
  contexte: string
}

export interface ObjectifLabo {
  id: string
  type: string
  poids: number
  fr: string
  en: string
  valeur?: string
  interface?: string
  ip?: string
  masque?: string
  vlan?: number
  nom?: string
  reseau?: string
  via?: string
}

export const MAX_COMMANDES = 400

// ---------------------------------------------------------------------
// Adresses
// ---------------------------------------------------------------------
function ipVersNombre(ip: string): number | null {
  const p = ip.split('.')
  if (p.length !== 4) return null
  let n = 0
  for (const x of p) {
    if (!/^\d{1,3}$/.test(x)) return null
    const v = Number(x)
    if (v > 255) return null
    n = n * 256 + v
  }
  return n
}

function masqueValide(m: string): boolean {
  const n = ipVersNombre(m)
  if (n === null || n === 0) return false
  const inv = 0xffffffff - n
  return ((inv + 1) & inv) === 0
}

function prefixe(m: string): number {
  const n = ipVersNombre(m) ?? 0
  let c = 0
  for (let i = 31; i >= 0; i--) if (Math.floor(n / 2 ** i) % 2 === 1) c++
  return c
}

function memeReseau(a: string, b: string, m: string): boolean {
  const x = ipVersNombre(a), y = ipVersNombre(b), k = ipVersNombre(m)
  if (x === null || y === null || k === null) return false
  return ((x & k) >>> 0) === ((y & k) >>> 0)
}

function adresseReseau(ip: string, m: string): string {
  const x = ipVersNombre(ip) ?? 0, k = ipVersNombre(m) ?? 0
  const r = (x & k) >>> 0
  return [24, 16, 8, 0].map((s) => (r >>> s) & 255).join('.')
}

// ---------------------------------------------------------------------
// Noms d'interfaces : g0/0, gi0/0, Gig 0/0 → GigabitEthernet0/0
// ---------------------------------------------------------------------
export function nomInterface(brut: string): string | null {
  const t = brut.replace(/\s+/g, '').toLowerCase()
  const m = t.match(/^([a-z]+)([\d/.]+)$/)
  if (!m) return null
  const [, type, num] = m
  if ('gigabitethernet'.startsWith(type) && type.length >= 1) return 'GigabitEthernet' + num
  if ('fastethernet'.startsWith(type) && type.length >= 1) return 'FastEthernet' + num
  if ('vlan'.startsWith(type) && type.length >= 1 && /^\d+$/.test(num)) return 'Vlan' + num
  if ('serial'.startsWith(type) && type.length >= 1) return 'Serial' + num
  return null
}

function abrege(nom: string): string {
  return nom.replace('GigabitEthernet', 'Gi').replace('FastEthernet', 'Fa').replace('Serial', 'Se')
}

// ---------------------------------------------------------------------
// Session
// ---------------------------------------------------------------------
export function creerSession(initial: EtatIos): SessionIos {
  return { etat: JSON.parse(JSON.stringify(initial)) as EtatIos, mode: 'user', contexte: '' }
}

export function invite(s: SessionIos): string {
  const h = s.etat.hostname
  switch (s.mode) {
    case 'user': return h + '>'
    case 'priv': return h + '#'
    case 'config': return h + '(config)#'
    case 'if': return h + '(config-if)#'
    case 'vlan': return h + '(config-vlan)#'
    case 'line': return h + '(config-line)#'
  }
  return h + '>'
}

const INVALIDE = "% Invalid input detected at '^' marker."
const INCOMPLET = '% Incomplete command.'

// Choisit le mot-clé correspondant à une abréviation (« conf » → « configure »)
function motCle(saisi: string | undefined, possibles: string[]): string | null | 'ambigu' {
  if (!saisi) return null
  const s = saisi.toLowerCase()
  if (possibles.includes(s)) return s
  const c = possibles.filter((p) => p.startsWith(s))
  if (c.length === 1) return c[0]
  return c.length > 1 ? 'ambigu' : null
}

function modifie(s: SessionIos): void {
  s.etat.version++
}

export function executer(s: SessionIos, ligneBrute: string): string {
  const ligne = ligneBrute.trim().slice(0, 300)
  if (!ligne || ligne.startsWith('!')) return ''
  const mots = ligne.split(/\s+/)
  // « do » : commande du mode privilégié depuis un mode de configuration
  if (['config', 'if', 'vlan', 'line'].includes(s.mode) && mots[0].toLowerCase() === 'do' && mots.length > 1) {
    return privilegie(s, mots.slice(1), true)
  }
  switch (s.mode) {
    case 'user': return utilisateur(s, mots)
    case 'priv': return privilegie(s, mots, false)
    case 'config': return configuration(s, mots)
    case 'if':
    case 'vlan':
    case 'line': {
      const sortie = s.mode === 'if' ? modeInterface(s, mots) : s.mode === 'vlan' ? modeVlan(s, mots) : modeLigne(s, mots)
      if (sortie !== INVALIDE) return sortie
      // Comme sur IOS : une commande globale tapée dans un sous-mode y est exécutée
      // (ex. « vlan 20 » depuis config-vlan) et ramène au mode de configuration.
      const avant = { mode: s.mode, contexte: s.contexte }
      s.mode = 'config'
      const globale = configuration(s, mots)
      if (globale === INVALIDE) { s.mode = avant.mode; s.contexte = avant.contexte }
      return globale
    }
  }
  return INVALIDE
}

function reponseMot(k: string | null | 'ambigu', saisi: string): string | null {
  if (k === 'ambigu') return `% Ambiguous command:  "${saisi}"`
  if (k === null) return INVALIDE
  return null
}

function utilisateur(s: SessionIos, m: string[]): string {
  const k = motCle(m[0], ['enable', 'exit', 'logout', 'ping', 'show'])
  const e = reponseMot(k, m[0]); if (e) return e
  if (k === 'enable') { s.mode = 'priv'; return '' }
  if (k === 'exit' || k === 'logout') return ''
  if (k === 'ping') return ping(s, m[1])
  return afficher(s, m.slice(1), true)
}

function privilegie(s: SessionIos, m: string[], viaDo: boolean): string {
  const k = motCle(m[0], ['configure', 'copy', 'disable', 'end', 'exit', 'ping', 'show', 'write'])
  const e = reponseMot(k, m[0]); if (e) return e
  if (k === 'configure') {
    if (viaDo) return INVALIDE
    if (m[1] && motCle(m[1], ['terminal']) !== 'terminal') return INVALIDE
    s.mode = 'config'
    return 'Enter configuration commands, one per line.  End with CNTL/Z.'
  }
  if (k === 'disable') { if (!viaDo) s.mode = 'user'; return '' }
  if (k === 'exit' || k === 'end') { if (!viaDo && k === 'exit') s.mode = 'user'; return '' }
  if (k === 'ping') return ping(s, m[1])
  if (k === 'show') return afficher(s, m.slice(1), false)
  if (k === 'write') {
    if (m[1] && motCle(m[1], ['memory']) !== 'memory') return INVALIDE
    return sauver(s)
  }
  // copy running-config startup-config
  const a = motCle(m[1], ['running-config', 'startup-config'])
  const b = motCle(m[2], ['running-config', 'startup-config'])
  if (a === 'running-config' && b === 'startup-config') return 'Destination filename [startup-config]?\n' + sauver(s)
  return m.length < 3 ? INCOMPLET : INVALIDE
}

function sauver(s: SessionIos): string {
  s.etat.sauvegardee = s.etat.version
  return 'Building configuration...\n[OK]'
}

function finConfig(s: SessionIos, k: string): string {
  if (k === 'end') { s.mode = 'priv'; s.contexte = '' }
  else if (s.mode === 'config') { s.mode = 'priv' }
  else { s.mode = 'config'; s.contexte = '' }
  return ''
}

function configuration(s: SessionIos, m: string[]): string {
  const non = m[0].toLowerCase() === 'no'
  const mm = non ? m.slice(1) : m
  const k = motCle(mm[0], ['banner', 'enable', 'end', 'exit', 'hostname', 'interface', 'ip', 'line', 'service', 'vlan'])
  const e = reponseMot(k, mm[0] ?? ''); if (e) return e
  if (k === 'end' || k === 'exit') return finConfig(s, k)
  if (k === 'hostname') {
    if (non) { s.etat.hostname = s.etat.appareil === 'routeur' ? 'Router' : 'Switch'; modifie(s); return '' }
    if (!mm[1]) return INCOMPLET
    if (!/^[A-Za-z][A-Za-z0-9-]{0,62}$/.test(mm[1])) return INVALIDE
    s.etat.hostname = mm[1]; modifie(s); return ''
  }
  if (k === 'interface') {
    const nom = nomInterface(mm.slice(1).join(''))
    if (!nom) return mm[1] ? INVALIDE : INCOMPLET
    if (!s.etat.interfaces[nom]) {
      if (nom.startsWith('Vlan') && s.etat.appareil === 'commutateur') { s.etat.interfaces[nom] = { nom, up: false }; modifie(s) }
      else return INVALIDE
    }
    s.mode = 'if'; s.contexte = nom; return ''
  }
  if (k === 'vlan') {
    const id = Number(mm[1])
    if (!mm[1]) return INCOMPLET
    if (s.etat.appareil !== 'commutateur' || !Number.isInteger(id) || id < 2 || id > 4094) return INVALIDE
    if (non) { delete s.etat.vlans[String(id)]; modifie(s); return '' }
    if (!(String(id) in s.etat.vlans)) { s.etat.vlans[String(id)] = 'VLAN' + String(id).padStart(4, '0'); modifie(s) }
    s.mode = 'vlan'; s.contexte = String(id); return ''
  }
  if (k === 'enable') {
    const a = motCle(mm[1], ['secret', 'password'])
    if (a === 'secret' || a === 'password') {
      if (non) { s.etat.secret = false; modifie(s); return '' }
      if (!mm[2]) return INCOMPLET
      if (a === 'password') return '% Use "enable secret": it is stored encrypted.'
      s.etat.secret = true; modifie(s); return ''
    }
    return mm[1] ? INVALIDE : INCOMPLET
  }
  if (k === 'service') {
    if (motCle(mm[1], ['password-encryption']) !== 'password-encryption') return mm[1] ? INVALIDE : INCOMPLET
    s.etat.chiffrement = !non; modifie(s); return ''
  }
  if (k === 'banner') {
    if (motCle(mm[1], ['motd']) !== 'motd') return mm[1] ? INVALIDE : INCOMPLET
    if (non) { s.etat.banniere = ''; modifie(s); return '' }
    const texte = mm.slice(2).join(' ')
    const d = texte.charAt(0)
    const fin = texte.indexOf(d, 1)
    if (!d || fin < 2) return '% Write the message between two identical characters, e.g. banner motd #Authorized access only#'
    s.etat.banniere = texte.slice(1, fin); modifie(s); return ''
  }
  if (k === 'line') {
    const t = motCle(mm[1], ['console', 'vty'])
    if (t === 'console' && mm[2] === '0') { s.mode = 'line'; s.contexte = 'console'; return '' }
    if (t === 'vty' && mm[2] === '0' && /^\d+$/.test(mm[3] ?? '')) { s.mode = 'line'; s.contexte = 'vty'; return '' }
    return mm.length < 3 ? INCOMPLET : INVALIDE
  }
  // ip route
  if (motCle(mm[1], ['route']) !== 'route') return mm[1] ? INVALIDE : INCOMPLET
  const [reseau, masque, via] = [mm[2], mm[3], mm[4]]
  if (!reseau || !masque || !via) return INCOMPLET
  if (ipVersNombre(reseau) === null || !masqueValide(masque) || ipVersNombre(via) === null) return INVALIDE
  if (adresseReseau(reseau, masque) !== reseau) return '%Inconsistent address and mask'
  const autres = s.etat.routes.filter((r) => !(r.reseau === reseau && r.masque === masque && r.via === via))
  s.etat.routes = non ? autres : [...autres, { reseau, masque, via }]
  modifie(s)
  return ''
}

function modeInterface(s: SessionIos, m: string[]): string {
  const i = s.etat.interfaces[s.contexte]
  const non = m[0].toLowerCase() === 'no'
  const mm = non ? m.slice(1) : m
  const k = motCle(mm[0], ['description', 'end', 'exit', 'interface', 'ip', 'shutdown', 'switchport'])
  const e = reponseMot(k, mm[0] ?? ''); if (e) return e
  if (k === 'end' || k === 'exit') return finConfig(s, k)
  if (k === 'interface') return configuration(s, m)
  if (k === 'shutdown') {
    i.up = non; modifie(s)
    return non ? `%LINK-5-CHANGED: Interface ${i.nom}, changed state to up` : `%LINK-5-CHANGED: Interface ${i.nom}, changed state to administratively down`
  }
  if (k === 'description') {
    if (non) { delete i.description } else { if (!mm[1]) return INCOMPLET; i.description = mm.slice(1).join(' ').slice(0, 200) }
    modifie(s); return ''
  }
  if (k === 'ip') {
    if (motCle(mm[1], ['address']) !== 'address') return mm[1] ? INVALIDE : INCOMPLET
    if (non) { delete i.ip; delete i.masque; modifie(s); return '' }
    if (s.etat.appareil === 'commutateur' && !i.nom.startsWith('Vlan')) return INVALIDE
    if (!mm[2] || !mm[3]) return INCOMPLET
    if (ipVersNombre(mm[2]) === null || !masqueValide(mm[3])) return INVALIDE
    const res = adresseReseau(mm[2], mm[3])
    if (res === mm[2] || prefixe(mm[3]) > 30) return '% Bad mask /' + prefixe(mm[3]) + ' for address ' + mm[2]
    for (const autre of Object.values(s.etat.interfaces)) {
      if (autre.nom !== i.nom && autre.ip && autre.masque && memeReseau(autre.ip, mm[2], autre.masque)) {
        return `% ${mm[2]} overlaps with ${abrege(autre.nom)}`
      }
    }
    i.ip = mm[2]; i.masque = mm[3]; modifie(s); return ''
  }
  // switchport
  if (s.etat.appareil !== 'commutateur' || i.nom.startsWith('Vlan')) return INVALIDE
  const a = motCle(mm[1], ['access', 'mode', 'trunk'])
  if (a === 'mode') {
    const t = motCle(mm[2], ['access', 'trunk'])
    if (t !== 'access' && t !== 'trunk') return mm[2] ? INVALIDE : INCOMPLET
    i.mode = t; modifie(s); return ''
  }
  if (a === 'access') {
    if (motCle(mm[2], ['vlan']) !== 'vlan') return mm[2] ? INVALIDE : INCOMPLET
    const v = Number(mm[3])
    if (!Number.isInteger(v) || v < 1 || v > 4094) return mm[3] ? INVALIDE : INCOMPLET
    if (non) { delete i.vlan; modifie(s); return '' }
    let msg = ''
    if (v !== 1 && !(String(v) in s.etat.vlans)) { s.etat.vlans[String(v)] = 'VLAN' + String(v).padStart(4, '0'); msg = `% Access VLAN does not exist. Creating vlan ${v}` }
    i.vlan = v; modifie(s); return msg
  }
  if (a === 'trunk') return ''   // « switchport trunk allowed vlan … » accepté sans effet noté
  return mm[1] ? INVALIDE : INCOMPLET
}

function modeVlan(s: SessionIos, m: string[]): string {
  const k = motCle(m[0], ['end', 'exit', 'name'])
  const e = reponseMot(k, m[0]); if (e) return e
  if (k === 'end' || k === 'exit') return finConfig(s, k)
  if (!m[1]) return INCOMPLET
  if (!/^[A-Za-z0-9_-]{1,32}$/.test(m[1])) return INVALIDE
  s.etat.vlans[s.contexte] = m[1]; modifie(s); return ''
}

function modeLigne(s: SessionIos, m: string[]): string {
  const non = m[0].toLowerCase() === 'no'
  const mm = non ? m.slice(1) : m
  const k = motCle(mm[0], ['end', 'exit', 'login', 'password', 'transport'])
  const e = reponseMot(k, mm[0] ?? ''); if (e) return e
  if (k === 'end' || k === 'exit') return finConfig(s, k)
  const l = s.contexte === 'console' ? s.etat.console : s.etat.vty
  if (k === 'password') {
    if (non) { l.mdp = false; modifie(s); return '' }
    if (!mm[1]) return INCOMPLET
    l.mdp = true; modifie(s); return ''
  }
  if (k === 'login') {
    if (mm[1] && motCle(mm[1], ['local']) === 'local') { l.login = !non; modifie(s); return '' }
    l.login = !non; modifie(s); return ''
  }
  // transport input ssh
  if (s.contexte !== 'vty' || motCle(mm[1], ['input']) !== 'input') return INVALIDE
  const t = motCle(mm[2], ['all', 'none', 'ssh', 'telnet'])
  if (t === null || t === 'ambigu') return mm[2] ? INVALIDE : INCOMPLET
  s.etat.vty.ssh = t === 'ssh' && mm.length === 3; modifie(s); return ''
}

// ---------------------------------------------------------------------
// show et ping
// ---------------------------------------------------------------------
function afficher(s: SessionIos, m: string[], utilisateurSeul: boolean): string {
  const k = motCle(m[0], ['interfaces', 'ip', 'running-config', 'startup-config', 'version', 'vlan'])
  const e = reponseMot(k, m[0] ?? ''); if (e) return m[0] ? e : INCOMPLET
  if (k === 'running-config' || k === 'startup-config') {
    if (utilisateurSeul) return INVALIDE
    if (k === 'startup-config' && s.etat.sauvegardee === 0) return 'startup-config is not present'
    return configTexte(s.etat)
  }
  if (k === 'version') return 'SankoTalent IOS simulator — practice environment, not a real device.'
  if (k === 'vlan') {
    if (s.etat.appareil !== 'commutateur') return INVALIDE
    const lignes = ['VLAN Name                             Status    Ports', '---- -------------------------------- --------- -------------------------------']
    const ids = ['1', ...Object.keys(s.etat.vlans).sort((a, b) => Number(a) - Number(b))]
    for (const id of ids) {
      const nom = id === '1' ? 'default' : s.etat.vlans[id]
      const ports = Object.values(s.etat.interfaces)
        .filter((i) => !i.nom.startsWith('Vlan') && i.mode !== 'trunk' && (i.vlan ?? 1) === Number(id)).map((i) => abrege(i.nom))
      lignes.push(id.padEnd(5) + nom.padEnd(33) + 'active    ' + ports.join(', '))
    }
    return lignes.join('\n')
  }
  if (k === 'interfaces') {
    if (motCle(m[1], ['trunk']) === 'trunk') {
      const t = Object.values(s.etat.interfaces).filter((i) => i.mode === 'trunk')
      return t.length ? 'Port        Mode         Encapsulation  Status        Native vlan\n' +
        t.map((i) => abrege(i.nom).padEnd(12) + 'on           802.1q         trunking      1').join('\n') : ''
    }
    return INVALIDE
  }
  // show ip …
  const sous = motCle(m[1], ['interface', 'route'])
  if (sous === 'interface') {
    const lignes = ['Interface              IP-Address      OK? Method Status                Protocol']
    for (const i of Object.values(s.etat.interfaces)) {
      const st = i.up ? 'up' : 'administratively down'
      lignes.push(i.nom.padEnd(23) + (i.ip ?? 'unassigned').padEnd(16) + 'YES ' + (i.ip ? 'manual ' : 'unset  ') + st.padEnd(22) + (i.up ? 'up' : 'down'))
    }
    return lignes.join('\n')
  }
  if (sous === 'route') {
    if (s.etat.appareil !== 'routeur') return INVALIDE
    const lignes = ['Codes: C - connected, S - static', '']
    for (const i of Object.values(s.etat.interfaces)) {
      if (i.up && i.ip && i.masque) lignes.push(`C    ${adresseReseau(i.ip, i.masque)}/${prefixe(i.masque)} is directly connected, ${i.nom}`)
    }
    for (const r of s.etat.routes) lignes.push(`S    ${r.reseau}/${prefixe(r.masque)} [1/0] via ${r.via}`)
    return lignes.join('\n')
  }
  return m[1] ? INVALIDE : INCOMPLET
}

export function joignable(etat: EtatIos, dest: string): boolean {
  const connectees = Object.values(etat.interfaces).filter((i) => i.up && i.ip && i.masque)
  if (connectees.some((i) => i.ip === dest)) return true
  if (connectees.some((i) => memeReseau(i.ip as string, dest, i.masque as string))) return etat.hotes.includes(dest)
  if (!etat.distants.includes(dest)) return false
  return etat.routes.some((r) => memeReseau(r.reseau, dest, r.masque) &&
    etat.hotes.includes(r.via) && connectees.some((i) => memeReseau(i.ip as string, r.via, i.masque as string)))
}

function ping(s: SessionIos, dest?: string): string {
  if (!dest) return INCOMPLET
  if (ipVersNombre(dest) === null) return '% Unrecognized host or address.'
  const ok = joignable(s.etat, dest)
  return `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${dest}, timeout is 2 seconds:\n` +
    (ok ? '!!!!!\nSuccess rate is 100 percent (5/5)' : '.....\nSuccess rate is 0 percent (0/5)')
}

export function configTexte(e: EtatIos): string {
  const l: string[] = ['Building configuration...', '', '!', 'hostname ' + e.hostname, '!']
  if (e.chiffrement) l.push('service password-encryption')
  if (e.secret) l.push('enable secret 5 $1$mERr$hx5rVt7rPNoS4wqbXKX7m0')
  if (e.appareil === 'commutateur') {
    for (const id of Object.keys(e.vlans).sort((a, b) => Number(a) - Number(b))) l.push('!', 'vlan ' + id, ' name ' + e.vlans[id])
  }
  for (const i of Object.values(e.interfaces)) {
    l.push('!', 'interface ' + i.nom)
    if (i.description) l.push(' description ' + i.description)
    if (i.mode === 'trunk') l.push(' switchport mode trunk')
    if (i.mode === 'access') l.push(' switchport mode access')
    if (i.vlan && i.vlan !== 1) l.push(' switchport access vlan ' + i.vlan)
    l.push(i.ip ? ` ip address ${i.ip} ${i.masque}` : (e.appareil === 'routeur' || i.nom.startsWith('Vlan') ? ' no ip address' : ''))
    if (!i.up) l.push(' shutdown')
  }
  for (const r of e.routes) l.push('ip route ' + r.reseau + ' ' + r.masque + ' ' + r.via)
  if (e.banniere) l.push('!', 'banner motd ^C' + e.banniere + '^C')
  l.push('!', 'line con 0')
  if (e.console.mdp) l.push(' password 7 0822455D0A16')
  if (e.console.login) l.push(' login')
  l.push('line vty 0 4')
  if (e.vty.mdp) l.push(' password 7 0822455D0A16')
  if (e.vty.login) l.push(' login')
  if (e.vty.ssh) l.push(' transport input ssh')
  l.push('!', 'end')
  return l.filter((x) => x !== '').join('\n')
}

// ---------------------------------------------------------------------
// Correction
// ---------------------------------------------------------------------
export function objectifAtteint(e: EtatIos, o: ObjectifLabo): boolean {
  const i = o.interface ? e.interfaces[o.interface] : undefined
  switch (o.type) {
    case 'hostname': return e.hostname === o.valeur
    case 'ip': return !!i && i.ip === o.ip && i.masque === o.masque
    case 'up': return !!i && i.up
    case 'secret': return e.secret
    case 'chiffrement': return e.chiffrement
    case 'banniere': return e.banniere.trim().length >= 5
    case 'vlan': return String(o.vlan) in e.vlans && (!o.nom || e.vlans[String(o.vlan)].toLowerCase() === o.nom.toLowerCase())
    case 'access': return !!i && i.mode === 'access' && i.vlan === o.vlan
    case 'trunk': return !!i && i.mode === 'trunk'
    case 'route': return e.routes.some((r) => r.reseau === o.reseau && r.masque === o.masque && r.via === o.via)
    case 'joignable': return joignable(e, o.ip ?? '')
    case 'console': return e.console.mdp && e.console.login
    case 'vty_ssh': return e.vty.login && e.vty.ssh
    case 'sauvegarde': return e.version > 0 && e.sauvegardee === e.version
    default: return false
  }
}

export function corriger(initial: EtatIos, objectifs: ObjectifLabo[], commandes: string[]) {
  const s = creerSession(initial)
  for (const c of commandes.slice(0, MAX_COMMANDES)) executer(s, String(c))
  const details = objectifs.map((o) => ({ id: o.id, ok: objectifAtteint(s.etat, o), poids: o.poids }))
  const total = details.reduce((t, d) => t + d.poids, 0) || 1
  const score = Math.round((100 * details.filter((d) => d.ok).reduce((t, d) => t + d.poids, 0)) / total)
  return { score, details }
}
