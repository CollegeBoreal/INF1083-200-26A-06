import { Http } from '@nativescript/core';
import { AuthFailure } from '../auth/auth-backend';

declare const SECONDMAIN_SUPABASE_URL: string;
declare const SECONDMAIN_SUPABASE_PUBLISHABLE_KEY: string;
export const hostedUrl = SECONDMAIN_SUPABASE_URL;
const key = SECONDMAIN_SUPABASE_PUBLISHABLE_KEY;

export async function uploadHostedJpeg(objectPath: string, token: string, content: ArrayBuffer) {
  const result=await Http.request({
    url:hostedUrl+'/storage/v1/object/secondmain-photos/'+objectPath,
    method:'POST', timeout:30000, dontFollowRedirects:true,
    headers:{apikey:key, Authorization:'Bearer '+token, 'Content-Type':'image/jpeg', 'x-upsert':'false'},
    content,
  });
  if (result.statusCode < 200 || result.statusCode >= 300) {
    throw new HostedFailure('Supabase Storage a refusé le transfert de la photo.',result.statusCode);
  }
}

export function hostedPhoto(objectPath: string, token: string) {
  return Http.request({
    url:hostedUrl+'/storage/v1/object/authenticated/secondmain-photos/'+objectPath,
    method:'GET', timeout:12000, dontFollowRedirects:true,
    headers:{apikey:key,Authorization:'Bearer '+token},
  });
}

export interface HostedSession {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
  user: { id: string; email: string; user_metadata?: { first_name?: string; last_name?: string } };
}

export class HostedFailure extends AuthFailure {
  constructor(message: string, readonly status: number, readonly code?: string) { super(message); }
}

export async function hostedRequest<T>(method: string, route: string, token = '', body?: unknown) {
  let response;
  try {
    response = await Http.request({
      url:hostedUrl+route, method, timeout:12000, dontFollowRedirects:true,
      headers:{apikey:key, 'Content-Type':'application/json',
        ...(method==='PATCH' && route.startsWith('/rest/') ? {Prefer:'return=representation'} : {}),
        ...(token ? {Authorization:'Bearer '+token} : {})},
      content:body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new HostedFailure('Connexion à Supabase impossible. Vérifiez le réseau et réessayez.',0);
  }
  if (response.statusCode < 200 || response.statusCode >= 300) {
    let details;
    try { details=response.content.toJSON(); } catch {}
    const message = details?.code === 'invalid_credentials' ? 'Courriel ou mot de passe incorrect.'
      : details?.code === 'user_already_exists' || details?.error_code === 'user_already_exists' ? 'Ce courriel est déjà utilisé.'
      : details?.message || details?.msg || details?.error_description || 'Le service a refusé cette action.';
    throw new HostedFailure(message,response.statusCode,details?.code);
  }
  return (response.statusCode === 204 || !response.content?.toString()) ? undefined as T : response.content.toJSON() as T;
}
