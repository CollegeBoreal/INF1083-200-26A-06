// =====================================================================
// Moteur de simulation d'un terminal Linux (Ubuntu) de SankoTalent — laboratoires pratiques
//
// Une SIMULATION : aucun programme n'est lancé, aucun fichier réel n'est touché.
// Le même fichier sert à deux endroits, qui doivent rester IDENTIQUES :
//   - projet serveur, functions/_shared/moteur-linux.ts   (correction au serveur)
//   - sankotalent/src/app/shared/labo/moteur-linux.ts           (terminal de l'application)
// =====================================================================

export interface NoeudLinux {
  type: 'f' | 'd'
  contenu?: string
  proprio: string
  groupe: string
  mode: string        // octal, ex. « 755 »
}

export interface EtatLinux {
  hostname: string
  utilisateur: string
  cwd: string
  fichiers: Record<string, NoeudLinux>
  utilisateurs: Record<string, { groupes: string[]; mdp: boolean }>
  groupes: string[]
  services: Record<string, { actif: boolean; auto: boolean; paquet: string }>
  paquets: string[]
  disponibles: string[]
  pare_feu: { actif: boolean; regles: string[] }
  version: number
}

export interface SessionLinux {
  etat: EtatLinux
  historique: string[]
}

export interface ObjectifLinux {
  id: string
  type: string
  poids: number
  fr: string
  en: string
  chemin?: string
  texte?: string
  mode?: string
  proprio?: string
  groupe?: string
  nom?: string
  regle?: string
}

export const MAX_COMMANDES_LINUX = 400

// ---------------------------------------------------------------------
// Chemins et droits
// ---------------------------------------------------------------------
function normaliser(s: SessionLinux, chemin: string): string {
  const e = s.etat
  let c = chemin.trim()
  if (c === '~' || c.startsWith('~/')) c = '/home/' + e.utilisateur + c.slice(1)
  if (!c.startsWith('/')) c = e.cwd + '/' + c
  const parts: string[] = []
  for (const p of c.split('/')) {
    if (!p || p === '.') continue
    if (p === '..') parts.pop()
    else parts.push(p)
  }
  return '/' + parts.join('/')
}

function parent(chemin: string): string {
  const i = chemin.lastIndexOf('/')
  return i <= 0 ? '/' : chemin.slice(0, i)
}

function nomDe(chemin: string): string {
  return chemin.slice(chemin.lastIndexOf('/') + 1)
}

function noeud(e: EtatLinux, chemin: string): NoeudLinux | undefined {
  if (chemin === '/') return { type: 'd', proprio: 'root', groupe: 'root', mode: '755' }
  return e.fichiers[chemin]
}

function groupesDe(e: EtatLinux, u: string): string[] {
  return [u, ...(e.utilisateurs[u]?.groupes ?? [])]
}

// droit : 4 = lecture, 2 = écriture, 1 = exécution / traversée
function peut(e: EtatLinux, n: NoeudLinux, u: string, droit: number): boolean {
  if (u === 'root') return true
  const m = n.mode.padStart(3, '0').slice(-3).split('').map(Number)
  const chiffre = n.proprio === u ? m[0] : groupesDe(e, u).includes(n.groupe) ? m[1] : m[2]
  return (chiffre & droit) === droit
}

function enfants(e: EtatLinux, dossier: string): string[] {
  const pre = dossier === '/' ? '/' : dossier + '/'
  return Object.keys(e.fichiers).filter((k) => k.startsWith(pre) && !k.slice(pre.length).includes('/')).sort()
}

function modifie(s: SessionLinux): void {
  s.etat.version++
}

// ---------------------------------------------------------------------
// Session
// ---------------------------------------------------------------------
export function creerSessionLinux(initial: EtatLinux): SessionLinux {
  return { etat: JSON.parse(JSON.stringify(initial)) as EtatLinux, historique: [] }
}

export function inviteLinux(s: SessionLinux): string {
  const e = s.etat
  const maison = '/home/' + e.utilisateur
  const ici = e.cwd === maison ? '~' : e.cwd.startsWith(maison + '/') ? '~' + e.cwd.slice(maison.length) : e.cwd
  return `${e.utilisateur}@${e.hostname}:${ici}$`
}

// Découpe une ligne en mots, en respectant les guillemets simples et doubles
function mots(ligne: string): string[] {
  const r: string[] = []
  let cur = ''
  let q = ''
  let dans = false
  for (const ch of ligne) {
    if (q) {
      if (ch === q) q = ''
      else cur += ch
    } else if (ch === '"' || ch === "'") { q = ch; dans = true }
    else if (/\s/.test(ch)) { if (cur || dans) { r.push(cur); cur = ''; dans = false } }
    else cur += ch
  }
  if (cur || dans) r.push(cur)
  return r
}

export function executerLinux(s: SessionLinux, ligneBrute: string): string {
  const ligne = ligneBrute.trim().slice(0, 500)
  if (!ligne || ligne.startsWith('#')) return ''
  s.historique.push(ligne)
  // Redirection > ou >> (une seule, à la fin)
  let cible = ''
  let ajout = false
  let corps = ligne
  const red = ligne.match(/^(.*?)\s*(>>?)\s*([^\s>|]+)\s*$/)
  if (red && !/^\s*(sudo\s+)?(grep|awk)\b.*['"][^'"]*>[^'"]*['"]\s*$/.test(ligne)) {
    corps = red[1]; ajout = red[2] === '>>'; cible = red[3]
  }
  // Tuyaux |
  const etapes = corps.split('|').map((x) => x.trim())
  let entree: string | null = null
  let sortie = ''
  for (let i = 0; i < etapes.length; i++) {
    const r = commande(s, mots(etapes[i]), entree, 'utilisateur')
    if (r.erreur) return r.erreur
    sortie = r.sortie
    entree = sortie
  }
  if (cible) return ecrireFichier(s, cible, sortie + (sortie && !sortie.endsWith('\n') ? '\n' : ''), ajout, s.etat.utilisateur)
  return sortie
}

interface Resultat { sortie: string; erreur?: string }
const ok = (sortie = ''): Resultat => ({ sortie })
const ko = (erreur: string): Resultat => ({ sortie: '', erreur })

function ecrireFichier(s: SessionLinux, chemin: string, texte: string, ajout: boolean, u: string): string {
  const e = s.etat
  const c = normaliser(s, chemin)
  const n = noeud(e, c)
  if (n && n.type === 'd') return `bash: ${chemin}: Is a directory`
  if (n) {
    if (!peut(e, n, u, 2)) return `bash: ${chemin}: Permission denied`
    n.contenu = ajout ? (n.contenu ?? '') + texte : texte
  } else {
    const p = noeud(e, parent(c))
    if (!p || p.type !== 'd') return `bash: ${chemin}: No such file or directory`
    if (!peut(e, p, u, 2)) return `bash: ${chemin}: Permission denied`
    e.fichiers[c] = { type: 'f', contenu: texte, proprio: u, groupe: u, mode: '644' }
  }
  modifie(s)
  return ''
}

function lire(s: SessionLinux, arg: string, u: string, cmd: string): Resultat {
  const c = normaliser(s, arg)
  const n = noeud(s.etat, c)
  if (!n) return ko(`${cmd}: ${arg}: No such file or directory`)
  if (n.type === 'd') return ko(`${cmd}: ${arg}: Is a directory`)
  if (!peut(s.etat, n, u, 4)) return ko(`${cmd}: ${arg}: Permission denied`)
  return ok(n.contenu ?? '')
}

function lignesDe(t: string): string[] {
  const l = t.split('\n')
  if (l.length && l[l.length - 1] === '') l.pop()
  return l
}

const AIDE = 'Simulated commands: pwd ls cd mkdir touch cat echo rm cp mv chmod chown whoami id hostname sudo useradd groupadd usermod passwd ' +
  'systemctl apt ufw grep head tail wc sort uniq cut awk ip ping df free history clear'

function commande(s: SessionLinux, m: string[], entree: string | null, _ctx: string, root = false): Resultat {
  const e = s.etat
  const u = root ? 'root' : e.utilisateur
  const [cmd, ...a] = m
  if (!cmd) return ok()
  const options = a.filter((x) => x.startsWith('-') && x.length > 1)
  const args = a.filter((x) => !(x.startsWith('-') && x.length > 1))
  const refuseRoot = (nom: string) => ko(`${nom}: Permission denied (are you root? try sudo)`)

  switch (cmd) {
    case 'help': case '?': return ok(AIDE)
    case 'clear': return ok()
    case 'pwd': return ok(e.cwd)
    case 'whoami': return ok(u)
    case 'hostname': return ok(e.hostname)
    case 'id': {
      const g = groupesDe(e, u)
      return ok(`uid=1000(${u}) gid=1000(${u}) groups=${g.map((x, i) => (1000 + i) + '(' + x + ')').join(',')}`)
    }
    case 'history': return ok(s.historique.map((h, i) => String(i + 1).padStart(5) + '  ' + h).join('\n'))
    case 'sudo': {
      if (!a.length) return ko('usage: sudo command')
      return commande(s, a, entree, _ctx, true)
    }
    case 'cd': {
      const c = normaliser(s, args[0] ?? '~')
      const n = noeud(e, c)
      if (!n) return ko(`bash: cd: ${args[0]}: No such file or directory`)
      if (n.type !== 'd') return ko(`bash: cd: ${args[0]}: Not a directory`)
      if (!peut(e, n, e.utilisateur, 1)) return ko(`bash: cd: ${args[0]}: Permission denied`)
      e.cwd = c
      return ok()
    }
    case 'ls': {
      const long = options.some((o) => o.includes('l'))
      const tous = options.some((o) => o.includes('a'))
      const c = normaliser(s, args[0] ?? '.')
      const n = noeud(e, c)
      if (!n) return ko(`ls: cannot access '${args[0]}': No such file or directory`)
      const liste = n.type === 'd' ? enfants(e, c) : [c]
      if (n.type === 'd' && !peut(e, n, u, 4)) return ko(`ls: cannot open directory '${args[0] ?? '.'}': Permission denied`)
      const vis = liste.filter((k) => tous || !nomDe(k).startsWith('.'))
      if (!long) return ok(vis.map(nomDe).join('  '))
      return ok(vis.map((k) => {
        const x = e.fichiers[k]
        return droitsTexte(x) + ' 1 ' + x.proprio.padEnd(8) + ' ' + x.groupe.padEnd(8) + ' ' +
          String(x.type === 'd' ? 4096 : (x.contenu ?? '').length).padStart(6) + ' Nov 27 09:00 ' + nomDe(k)
      }).join('\n'))
    }
    case 'mkdir': {
      if (!args.length) return ko('mkdir: missing operand')
      const p = options.some((o) => o.includes('p'))
      for (const arg of args) {
        const c = normaliser(s, arg)
        if (noeud(e, c)) { if (p) continue; return ko(`mkdir: cannot create directory '${arg}': File exists`) }
        const chaine: string[] = []
        let x = c
        while (!noeud(e, x)) { chaine.unshift(x); x = parent(x) }
        if (chaine.length > 1 && !p) return ko(`mkdir: cannot create directory '${arg}': No such file or directory`)
        for (const d of chaine) {
          const par = noeud(e, parent(d)) as NoeudLinux
          if (par.type !== 'd') return ko(`mkdir: cannot create directory '${arg}': Not a directory`)
          if (!peut(e, par, u, 2)) return ko(`mkdir: cannot create directory '${arg}': Permission denied`)
          e.fichiers[d] = { type: 'd', proprio: u, groupe: u, mode: '755' }
        }
      }
      modifie(s)
      return ok()
    }
    case 'touch': {
      if (!args.length) return ko('touch: missing file operand')
      for (const arg of args) {
        const c = normaliser(s, arg)
        if (noeud(e, c)) continue
        const r = ecrireFichier(s, arg, '', true, u)
        if (r) return ko(r.replace('bash: ', 'touch: '))
      }
      return ok()
    }
    case 'echo': return ok(a.join(' '))
    case 'cat': {
      if (!args.length) return ok(entree ?? '')
      const r: string[] = []
      for (const arg of args) { const x = lire(s, arg, u, 'cat'); if (x.erreur) return x; r.push(x.sortie) }
      return ok(r.join('').replace(/\n$/, ''))
    }
    case 'rm': {
      if (!args.length) return ko('rm: missing operand')
      const rec = options.some((o) => /r/i.test(o))
      for (const arg of args) {
        const c = normaliser(s, arg)
        const n = noeud(e, c)
        if (!n) return ko(`rm: cannot remove '${arg}': No such file or directory`)
        if (n.type === 'd' && !rec) return ko(`rm: cannot remove '${arg}': Is a directory`)
        if (!peut(e, noeud(e, parent(c)) as NoeudLinux, u, 2)) return ko(`rm: cannot remove '${arg}': Permission denied`)
        for (const k of Object.keys(e.fichiers)) if (k === c || k.startsWith(c + '/')) delete e.fichiers[k]
      }
      modifie(s)
      return ok()
    }
    case 'cp': case 'mv': {
      if (args.length !== 2) return ko(`${cmd}: missing file operand`)
      const src = normaliser(s, args[0])
      const n = noeud(e, src)
      if (!n) return ko(`${cmd}: cannot stat '${args[0]}': No such file or directory`)
      if (n.type === 'd') return ko(`${cmd}: -r not specified; omitting directory '${args[0]}'`)
      if (!peut(e, n, u, 4)) return ko(`${cmd}: cannot open '${args[0]}' for reading: Permission denied`)
      let dst = normaliser(s, args[1])
      if (noeud(e, dst)?.type === 'd') dst = dst + '/' + nomDe(src)
      const r = ecrireFichier(s, dst, n.contenu ?? '', false, u)
      if (r) return ko(r.replace('bash: ', cmd + ': '))
      if (cmd === 'mv') { delete e.fichiers[src]; modifie(s) }
      return ok()
    }
    case 'chmod': {
      const reste = a.filter((x) => x !== '-R')
      if (reste.length < 2) return ko('chmod: missing operand')
      const [m0, ...cibles] = reste
      for (const arg of cibles) {
        const c = normaliser(s, arg)
        const n = noeud(e, c)
        if (!n) return ko(`chmod: cannot access '${arg}': No such file or directory`)
        if (u !== 'root' && n.proprio !== u) return ko(`chmod: changing permissions of '${arg}': Operation not permitted`)
        const nv = nouveauMode(n.mode, m0)
        if (!nv) return ko(`chmod: invalid mode: '${m0}'`)
        n.mode = nv
      }
      modifie(s)
      return ok()
    }
    case 'chown': {
      if (args.length < 2) return ko('chown: missing operand')
      if (u !== 'root') return ko(`chown: changing ownership of '${args[1]}': Operation not permitted`)
      const [qui, grp] = args[0].split(':')
      if (qui && qui !== 'root' && !e.utilisateurs[qui]) return ko(`chown: invalid user: '${args[0]}'`)
      if (grp && !e.groupes.includes(grp) && !e.utilisateurs[grp] && grp !== 'root') return ko(`chown: invalid group: '${args[0]}'`)
      const rec = options.some((o) => /R/.test(o))
      for (const arg of args.slice(1)) {
        const c = normaliser(s, arg)
        if (!noeud(e, c) || c === '/') return ko(`chown: cannot access '${arg}': No such file or directory`)
        for (const k of Object.keys(e.fichiers)) {
          if (k === c || (rec && k.startsWith(c + '/'))) {
            if (qui) e.fichiers[k].proprio = qui
            if (grp) e.fichiers[k].groupe = grp
          }
        }
      }
      modifie(s)
      return ok()
    }
    case 'groupadd': {
      if (u !== 'root') return refuseRoot('groupadd')
      if (!args[0]) return ko('Usage: groupadd [options] GROUP')
      if (e.groupes.includes(args[0])) return ko(`groupadd: group '${args[0]}' already exists`)
      e.groupes.push(args[0]); modifie(s)
      return ok()
    }
    case 'useradd': case 'adduser': {
      if (u !== 'root') return refuseRoot(cmd)
      const nom = args[args.length - 1]
      if (!nom || !/^[a-z_][a-z0-9_-]{0,31}$/.test(nom)) return ko(`${cmd}: invalid user name '${nom ?? ''}'`)
      if (e.utilisateurs[nom]) return ko(`${cmd}: user '${nom}' already exists`)
      const iG = a.indexOf('-G')
      const groupes = iG >= 0 && a[iG + 1] ? a[iG + 1].split(',') : []
      for (const g of groupes) if (!e.groupes.includes(g)) return ko(`${cmd}: group '${g}' does not exist`)
      e.utilisateurs[nom] = { groupes, mdp: false }
      if (cmd === 'adduser' || a.includes('-m')) e.fichiers['/home/' + nom] = { type: 'd', proprio: nom, groupe: nom, mode: '750' }
      modifie(s)
      return ok(cmd === 'adduser' ? `Adding user '${nom}' ...\nCreating home directory '/home/${nom}' ...` : '')
    }
    case 'usermod': {
      if (u !== 'root') return refuseRoot('usermod')
      const nom = args[args.length - 1]
      if (!e.utilisateurs[nom]) return ko(`usermod: user '${nom ?? ''}' does not exist`)
      const iG = a.findIndex((x) => x === '-aG' || x === '-G')
      if (iG < 0 || !a[iG + 1]) return ko('Usage: usermod -aG GROUP USER')
      const gs = a[iG + 1].split(',')
      for (const g of gs) if (!e.groupes.includes(g)) return ko(`usermod: group '${g}' does not exist`)
      const avant = a[iG] === '-aG' ? e.utilisateurs[nom].groupes : []
      e.utilisateurs[nom].groupes = Array.from(new Set([...avant, ...gs]))
      modifie(s)
      return ok()
    }
    case 'passwd': {
      const nom = args[0] ?? e.utilisateur
      if (nom !== e.utilisateur && u !== 'root') return ko('passwd: You may not view or modify password information for ' + nom + '.')
      if (!e.utilisateurs[nom]) return ko(`passwd: user '${nom}' does not exist`)
      e.utilisateurs[nom].mdp = true; modifie(s)
      return ok('New password: \nRetype new password: \npasswd: password updated successfully (simulated: no password is stored)')
    }
    case 'systemctl': {
      const action = args[0]
      const svc = (args[1] ?? '').replace(/\.service$/, '')
      if (!action) return ko('systemctl: missing command')
      const x = e.services[svc]
      if (!x || !e.paquets.includes(x.paquet)) return ko(`Unit ${svc}.service could not be found.`)
      if (action === 'status') {
        return ok(`● ${svc}.service\n     Loaded: loaded (/lib/systemd/system/${svc}.service; ${x.auto ? 'enabled' : 'disabled'})\n     Active: ${x.actif ? 'active (running)' : 'inactive (dead)'}`)
      }
      if (u !== 'root') return ko('Failed to ' + action + ' ' + svc + '.service: Access denied (use sudo)')
      if (action === 'start' || action === 'restart' || action === 'reload') x.actif = true
      else if (action === 'stop') x.actif = false
      else if (action === 'enable') { x.auto = true; if (options.includes('--now')) x.actif = true }
      else if (action === 'disable') x.auto = false
      else return ko(`Unknown command verb ${action}.`)
      modifie(s)
      return ok(action === 'enable' ? `Created symlink /etc/systemd/system/multi-user.target.wants/${svc}.service → /lib/systemd/system/${svc}.service.` : '')
    }
    case 'apt': case 'apt-get': {
      const action = args[0]
      if (action === 'update') return u === 'root' ? ok('Reading package lists... Done') : ko('E: Could not open lock file - are you root?')
      if (action === 'install') {
        if (u !== 'root') return ko('E: Could not open lock file /var/lib/dpkg/lock-frontend - are you root?')
        for (const p of args.slice(1)) if (!e.disponibles.includes(p) && !e.paquets.includes(p)) return ko(`E: Unable to locate package ${p}`)
        const nouveaux = args.slice(1).filter((p) => !e.paquets.includes(p))
        e.paquets.push(...nouveaux)
        // Un serveur web installe son dossier de publication
        if (nouveaux.some((p) => p === 'nginx' || p === 'apache2')) {
          for (const dd of ['/var/www', '/var/www/html']) if (!e.fichiers[dd]) e.fichiers[dd] = { type: 'd', proprio: 'root', groupe: 'root', mode: '755' }
          e.fichiers['/var/www/html/index.nginx-debian.html'] = { type: 'f', contenu: '<h1>Welcome to nginx!</h1>\n', proprio: 'root', groupe: 'root', mode: '644' }
        }
        for (const svc of Object.keys(e.services)) if (nouveaux.includes(e.services[svc].paquet)) { e.services[svc].actif = true; e.services[svc].auto = true }
        modifie(s)
        return ok(nouveaux.length ? `Setting up ${nouveaux.join(', ')} ...` : 'Already the newest version.')
      }
      return ko(`E: Invalid operation ${action ?? ''}`)
    }
    case 'ufw': {
      if (u !== 'root') return ko('ERROR: You need to be root to run this script')
      const action = args[0]
      const pf = e.pare_feu
      if (action === 'status') {
        if (!pf.actif) return ok('Status: inactive')
        return ok('Status: active\n\nTo                         Action      From\n--                         ------      ----\n' +
          pf.regles.map((r) => r.startsWith('deny from ') ? 'Anywhere'.padEnd(27) + 'DENY        ' + r.slice(10) : r.slice(6).padEnd(27) + 'ALLOW       Anywhere').join('\n'))
      }
      if (action === 'enable') { pf.actif = true; modifie(s); return ok('Firewall is active and enabled on system startup') }
      if (action === 'disable') { pf.actif = false; modifie(s); return ok('Firewall stopped and disabled on system startup') }
      if (action === 'allow' || action === 'deny') {
        const alias: Record<string, string> = { ssh: '22/tcp', OpenSSH: '22/tcp', http: '80/tcp', https: '443/tcp' }
        let r = ''
        if (args[1] === 'from' && args[2]) r = action + ' from ' + args[2]
        else if (args[1]) r = action + ' ' + (alias[args[1]] ?? (/^\d+$/.test(args[1]) ? args[1] + '/tcp' : args[1]))
        if (!r) return ko('ERROR: Wrong number of arguments')
        if (!pf.regles.includes(r)) pf.regles.push(r)
        modifie(s)
        return ok('Rule added')
      }
      return ko('ERROR: Invalid syntax')
    }
    case 'grep': {
      const motif = args[0]
      if (motif === undefined) return ko('Usage: grep [OPTION]... PATTERNS [FILE]...')
      let texte = entree ?? ''
      if (args[1]) { const x = lire(s, args[1], u, 'grep'); if (x.erreur) return x; texte = x.sortie }
      else if (entree === null) return ko('grep: no input file given (simulator)')
      const i = options.some((o) => o.includes('i'))
      const v = options.some((o) => o.includes('v'))
      const c = options.some((o) => o.includes('c'))
      const l = lignesDe(texte).filter((x) => (i ? x.toLowerCase().includes(motif.toLowerCase()) : x.includes(motif)) !== v)
      return ok(c ? String(l.length) : l.join('\n'))
    }
    case 'head': case 'tail': {
      const iN = a.indexOf('-n')
      const n = iN >= 0 ? Number(a[iN + 1]) : Number((options.find((o) => /^-\d+$/.test(o)) ?? '-10').slice(1))
      const fic = args.filter((x) => x !== String(n))[0]
      let texte = entree ?? ''
      if (fic) { const x = lire(s, fic, u, cmd); if (x.erreur) return x; texte = x.sortie }
      const l = lignesDe(texte)
      return ok((cmd === 'head' ? l.slice(0, n) : l.slice(-n)).join('\n'))
    }
    case 'wc': {
      let texte = entree ?? ''
      if (args[0]) { const x = lire(s, args[0], u, 'wc'); if (x.erreur) return x; texte = x.sortie }
      return ok(String(lignesDe(texte).length) + (args[0] ? ' ' + args[0] : ''))
    }
    case 'sort': {
      const l = lignesDe(entree ?? (args[0] ? lire(s, args[0], u, 'sort').sortie : ''))
      const num = options.some((o) => o.includes('n'))
      l.sort((x, y) => (num ? parseFloat(x) - parseFloat(y) : x < y ? -1 : x > y ? 1 : 0))
      if (options.some((o) => o.includes('r'))) l.reverse()
      return ok(l.join('\n'))
    }
    case 'uniq': {
      const l = lignesDe(entree ?? '')
      const r: [string, number][] = []
      for (const x of l) { if (r.length && r[r.length - 1][0] === x) r[r.length - 1][1]++; else r.push([x, 1]) }
      return ok(options.some((o) => o.includes('c')) ? r.map(([x, n]) => String(n).padStart(7) + ' ' + x).join('\n') : r.map(([x]) => x).join('\n'))
    }
    case 'cut': {
      const d = (a.find((x) => x.startsWith('-d')) ?? '-d\t').slice(2) || a[a.indexOf('-d') + 1] || '\t'
      const fArg = (a.find((x) => x.startsWith('-f')) ?? '-f1').slice(2) || a[a.indexOf('-f') + 1]
      const f = Number(fArg)
      return ok(lignesDe(entree ?? '').map((x) => x.split(d)[f - 1] ?? '').join('\n'))
    }
    case 'awk': {
      const prog = a[0] ?? ''
      const m2 = prog.match(/^\{\s*print\s+((\$\d+\s*,?\s*)+)\}$/)
      if (!m2) return ko("awk: only '{print $N}' is simulated")
      const champs = (m2[1].match(/\$\d+/g) ?? []).map((x) => Number(x.slice(1)))
      let texte = entree ?? ''
      if (a[1]) { const x = lire(s, a[1], u, 'awk'); if (x.erreur) return x; texte = x.sortie }
      return ok(lignesDe(texte).map((x) => { const p = x.trim().split(/\s+/); return champs.map((c) => (c === 0 ? x : p[c - 1] ?? '')).join(' ') }).join('\n'))
    }
    case 'ip': {
      if (args[0] === 'a' || args[0] === 'addr' || args[0] === 'address') {
        return ok('1: lo: <LOOPBACK,UP> mtu 65536\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <BROADCAST,MULTICAST,UP> mtu 1500\n    inet 192.168.20.15/24 brd 192.168.20.255 scope global eth0')
      }
      return ko('Object "' + (args[0] ?? '') + '" is unknown (simulator: ip a)')
    }
    case 'ping': return ok(`PING ${args[0] ?? ''}: simulated — the network is not reachable from the lab.`)
    case 'df': return ok('Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        40G   12G   26G  32% /')
    case 'free': return ok('               total        used        free\nMem:           3.8Gi       1.1Gi       2.1Gi')
    case 'nano': case 'vi': case 'vim': return ko(`${cmd}: editors are not available in the simulator; use echo "text" > file`)
    default: return ko(`${cmd}: command not found`)
  }
}

function droitsTexte(n: NoeudLinux): string {
  const r = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx']
  return (n.type === 'd' ? 'd' : '-') + n.mode.padStart(3, '0').slice(-3).split('').map((c) => r[Number(c)]).join('')
}

function nouveauMode(actuel: string, m: string): string | null {
  if (/^[0-7]{3,4}$/.test(m)) return m.slice(-3)
  const s = m.match(/^([ugoa]*)([+\-=])([rwx]+)$/)
  if (!s) return null
  const qui = s[1] || 'a'
  const bits = (s[3].includes('r') ? 4 : 0) + (s[3].includes('w') ? 2 : 0) + (s[3].includes('x') ? 1 : 0)
  const c = actuel.padStart(3, '0').slice(-3).split('').map(Number)
  const idx = [qui.includes('u') || qui.includes('a'), qui.includes('g') || qui.includes('a'), qui.includes('o') || qui.includes('a')]
  for (let i = 0; i < 3; i++) {
    if (!idx[i]) continue
    if (s[2] === '+') c[i] |= bits
    else if (s[2] === '-') c[i] &= ~bits & 7
    else c[i] = bits
  }
  return c.join('')
}

// ---------------------------------------------------------------------
// Correction
// ---------------------------------------------------------------------
export function objectifLinuxAtteint(e: EtatLinux, o: ObjectifLinux): boolean {
  const n = o.chemin ? e.fichiers[o.chemin] : undefined
  switch (o.type) {
    case 'dossier': return !!n && n.type === 'd'
    case 'fichier': return !!n && n.type === 'f'
    case 'absent': return !n
    case 'contient': return !!n && n.type === 'f' && (n.contenu ?? '').toLowerCase().includes((o.texte ?? '').toLowerCase())
    case 'mode': return !!n && n.mode.padStart(3, '0').slice(-3) === o.mode
    case 'proprio': return !!n && (!o.proprio || n.proprio === o.proprio) && (!o.groupe || n.groupe === o.groupe)
    case 'groupe_existe': return e.groupes.includes(o.nom ?? '')
    case 'utilisateur': return !!e.utilisateurs[o.nom ?? '']
    case 'dans_groupe': return !!e.utilisateurs[o.nom ?? ''] && e.utilisateurs[o.nom ?? ''].groupes.includes(o.groupe ?? '')
    case 'mot_de_passe': return !!e.utilisateurs[o.nom ?? '']?.mdp
    case 'paquet': return e.paquets.includes(o.nom ?? '')
    case 'service_actif': return !!e.services[o.nom ?? '']?.actif && e.paquets.includes(e.services[o.nom ?? ''].paquet)
    case 'service_auto': return !!e.services[o.nom ?? '']?.auto && e.paquets.includes(e.services[o.nom ?? ''].paquet)
    case 'pare_feu_actif': return e.pare_feu.actif
    case 'regle': return e.pare_feu.regles.includes(o.regle ?? '')
    default: return false
  }
}

export function corrigerLinux(initial: EtatLinux, objectifs: ObjectifLinux[], commandes: string[]) {
  const s = creerSessionLinux(initial)
  for (const c of commandes.slice(0, MAX_COMMANDES_LINUX)) executerLinux(s, String(c))
  const details = objectifs.map((o) => ({ id: o.id, ok: objectifLinuxAtteint(s.etat, o), poids: o.poids }))
  const total = details.reduce((t, d) => t + d.poids, 0) || 1
  const score = Math.round((100 * details.filter((d) => d.ok).reduce((t, d) => t + d.poids, 0)) / total)
  return { score, details }
}
