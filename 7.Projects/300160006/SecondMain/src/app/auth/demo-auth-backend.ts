import { Injectable } from '@angular/core';
import { ApplicationSettings, isAndroid } from '@nativescript/core';
import { AuthFailure, LEGACY_ACCOUNT_ID } from './auth-backend';
import type { Account, AuthBackend, Credentials, Registration } from './auth-backend';
import { normalizeEmail, registrationError } from './auth-validation';

const ACCOUNTS_KEY = 'secondmain.demo.accounts.v1';
const SESSION_KEY = 'secondmain.demo.session.v1';
const ITERATIONS = 210_000;

const samples: readonly Account[] = [
  { id: LEGACY_ACCOUNT_ID, firstName: 'Sophie', lastName: 'Demo', email: 'local@secondmain.test' },
  { id: 'camille-demo', firstName: 'Camille', lastName: 'Demo', email: 'camille@secondmain.test' },
];
type LocalAccount = Account & { salt: string; verifier: string };

function publicAccount({ id, firstName, lastName, email }: Account): Account {
  return { id, firstName, lastName, email };
}

@Injectable({ providedIn: 'root' })
export class DemoAuthBackend implements AuthBackend {
  private accounts(): LocalAccount[] {
    return JSON.parse(ApplicationSettings.getString(ACCOUNTS_KEY, '[]'));
  }

  private startSession(account: Account) {
    ApplicationSettings.setString(SESSION_KEY, account.id);
    return publicAccount(account);
  }

  async restoreSession(): Promise<Account | null> {
    const id = ApplicationSettings.getString(SESSION_KEY, '');
    if (!id) return null;
    const account = samples.find(item => item.id === id) ?? this.accounts().find(item => item.id === id);
    return account ? publicAccount(account) : null;
  }

  async signIn({ email, password }: Credentials): Promise<Account> {
    const address = normalizeEmail(email);
    const account = this.accounts().find(item => item.email === address);
    if (!account || !this.matches(account, password)) {
      throw new AuthFailure('Courriel ou mot de passe incorrect.');
    }
    return this.startSession(account);
  }

  async openSample(email: string) {
    const sample = samples.find(account => account.email === email);
    if (!sample) throw new AuthFailure('Espace de démonstration introuvable.');
    return this.startSession(sample);
  }

  async register({ firstName, lastName, email, password }: Registration): Promise<Account> {
    const error = registrationError(firstName, lastName, email, password, password);
    if (error) throw new AuthFailure(error);
    if (!isAndroid) throw new AuthFailure('L’inscription de démonstration est disponible sur Android.');
    const address = normalizeEmail(email);
    const accounts = this.accounts();
    if (samples.some(account => account.email === address) || accounts.some(account => account.email === address)) {
      throw new AuthFailure('Cette adresse de démonstration est déjà utilisée.');
    }
    const salt = Array.create('byte', 16);
    new java.security.SecureRandom().nextBytes(salt);
    const account: LocalAccount = {
      id: java.util.UUID.randomUUID().toString(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: address,
      salt: android.util.Base64.encodeToString(salt, android.util.Base64.NO_WRAP),
      verifier: android.util.Base64.encodeToString(this.derive(password, salt), android.util.Base64.NO_WRAP),
    };
    ApplicationSettings.setString(ACCOUNTS_KEY, JSON.stringify([...accounts, account]));
    return this.startSession(account);
  }

  async recoverPassword(_email: string) {
    return {
      available: false,
      message: 'La récupération sera disponible avec le serveur. Aucun courriel n’a été envoyé.',
    };
  }

  async signOut() {
    ApplicationSettings.remove(SESSION_KEY);
  }

  private matches(account: LocalAccount, password: string) {
    if (!isAndroid) return false;
    const salt = android.util.Base64.decode(account.salt, android.util.Base64.DEFAULT);
    const verifier = android.util.Base64.decode(account.verifier, android.util.Base64.DEFAULT);
    return java.security.MessageDigest.isEqual(verifier, this.derive(password, salt));
  }

  private derive(password: string, salt: androidNative.Array<number>) {
    // Le stockage local reçoit uniquement le sel et le vérificateur dérivé.
    const chars = Array.create('char', password.length);
    for (let i = 0; i < password.length; i++) chars[i] = password.charAt(i);
    const spec = new javax.crypto.spec.PBEKeySpec(chars, salt, ITERATIONS, 256);
    try {
      return javax.crypto.SecretKeyFactory.getInstance('PBKDF2WithHmacSHA1').generateSecret(spec).getEncoded();
    } finally {
      spec.clearPassword();
      for (let i = 0; i < chars.length; i++) chars[i] = '\0';
    }
  }
}
