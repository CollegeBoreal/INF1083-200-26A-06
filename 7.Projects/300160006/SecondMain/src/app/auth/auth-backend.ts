export interface Account {
  readonly id: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface Registration extends Credentials {
  firstName: string;
  lastName: string;
}

export interface RecoveryResult {
  available: boolean;
  message: string;
}

export class AuthFailure extends Error {}

// Un adaptateur REST pourra gérer ses jetons sans les exposer aux écrans.
export interface AuthBackend {
  restoreSession(): Promise<Account | null>;
  signIn(credentials: Credentials): Promise<Account>;
  register(registration: Registration): Promise<Account>;
  recoverPassword(email: string): Promise<RecoveryResult>;
  signOut(): Promise<void>;
  resetPassword?(token: string, password: string): Promise<void>;
  changePassword?(currentPassword: string, password: string): Promise<void>;
  removeAccount?(password: string): Promise<void>;
}

export const LEGACY_ACCOUNT_ID = 'legacy-demo';
