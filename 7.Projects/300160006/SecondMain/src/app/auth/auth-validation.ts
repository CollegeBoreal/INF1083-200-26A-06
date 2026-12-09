export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export function emailError(email: string) {
  const value = normalizeEmail(email);
  return value.length <= 254 && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value)
    ? '' : 'Saisis une adresse courriel valide.';
}

export function registrationError(firstName: string, lastName: string, email: string, password: string, confirmation: string, demo = true) {
  if (!firstName.trim() || !lastName.trim() || firstName.trim().length > 60 || lastName.trim().length > 60) {
    return 'Saisis un prénom et un nom de 1 à 60 caractères.';
  }
  const invalidEmail = emailError(email);
  if (invalidEmail) return invalidEmail;
  const host = normalizeEmail(email).split('@')[1];
  if (demo && !host.endsWith('.test') && !['example.com', 'example.net', 'example.org'].includes(host)) {
    return 'Utilise une adresse fictive, par exemple alex@secondmain.test.';
  }
  const minimum = demo ? 8 : 12;
  if (password.length < minimum || password.length > 128 || !password.trim()) return 'Choisis un mot de passe de ' + minimum + ' à 128 caractères.';
  return password === confirmation ? '' : 'Les deux mots de passe doivent être identiques.';
}
