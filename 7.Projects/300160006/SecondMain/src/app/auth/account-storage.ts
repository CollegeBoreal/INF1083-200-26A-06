import { knownFolders, path } from '@nativescript/core';
import { LEGACY_ACCOUNT_ID } from './auth-backend';

export function accountPhotosPath(accountId: string) {
  return accountId === LEGACY_ACCOUNT_ID
    ? path.join(knownFolders.documents().path, 'photos')
    : path.join(knownFolders.documents().path, 'account-photos', 'account-' + encodeURIComponent(accountId));
}
