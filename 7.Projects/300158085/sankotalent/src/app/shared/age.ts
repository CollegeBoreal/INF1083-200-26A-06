// Date de naissance saisie « JJ/MM/AAAA » (habitude en RD Congo) → « AAAA-MM-JJ » pour le serveur
export function dateNaissanceIso(saisie: string): string | null {
  const m = (saisie || '').trim().match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})$/)
  if (!m) return null
  const [j, mo, a] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const d = new Date(Date.UTC(a, mo - 1, j))
  if (d.getUTCFullYear() !== a || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== j) return null
  if (d.getTime() > Date.now() || a < 1920) return null
  return `${a}-${String(mo).padStart(2, '0')}-${String(j).padStart(2, '0')}`
}

export function ageDe(iso: string): number {
  const [a, m, j] = iso.split('-').map(Number)
  const t = new Date()
  let age = t.getFullYear() - a
  if (t.getMonth() + 1 < m || (t.getMonth() + 1 === m && t.getDate() < j)) age--
  return age
}

export const AGE_MINIMUM = 15
export const AGE_MAJORITE = 18
