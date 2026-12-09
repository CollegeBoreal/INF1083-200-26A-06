import { Injectable, signal } from '@angular/core';
import { ApplicationSettings, File, Http, knownFolders, path } from '@nativescript/core';
import { AuthFailure } from '../auth/auth-backend';
import { hostedUrl, hostedRequest, hostedPhoto, uploadHostedJpeg, HostedFailure, type HostedSession } from './supabase-http';

declare const SECONDMAIN_API_URL: string;
export const apiUrl = SECONDMAIN_API_URL.replace(/\/+$/, '');
const TOKEN = 'secondmain.rest.token.v1';
const KEY = 'secondmain.api.session';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private token = '';
  private hostedSession?: HostedSession;
  private renewal?: Promise<HostedSession>;
  private readonly invalidation = signal(0);
  readonly expired = this.invalidation.asReadonly();

  saveHosted(session: HostedSession) {
    if (!session.access_token || !session.refresh_token || !session.user?.id) throw new AuthFailure('Session Supabase incomplète.');
    this.save(JSON.stringify(session));
    this.hostedSession = session;
  }

  async getHostedSession() {
    const current = this.hostedSession;
    if (!current) throw new AuthFailure('Connexion requise.');
    if (!current.expires_at || current.expires_at > Date.now()/1000+45) return current;
    if (!this.renewal) this.renewal = hostedRequest<HostedSession>('POST','/auth/v1/token?grant_type=refresh_token','',{refresh_token:current.refresh_token})
      .then(value => {
        if (this.hostedSession !== current) throw new AuthFailure('La session a changé.');
        this.saveHosted(value);
        return value;
      }).catch(error => {
        if (error instanceof HostedFailure && [400,401,403].includes(error.status) && this.hostedSession === current) {
          this.clear();
          this.invalidation.update(value=>value+1);
        }
        throw error;
      }).finally(() => { this.renewal=undefined; });
    return this.renewal;
  }

  async hosted<T>(method: string, route: string, body?: unknown) {
    const session=await this.getHostedSession();
    return hostedRequest<T>(method,route,session.access_token,body);
  }

  async uploadHostedPhoto(source: string) {
    const session=await this.getHostedSession();
    const file=new java.io.File(source);
    if (!file.isFile() || file.length() < 1 || file.length() > 4 * 1024 * 1024) {
      throw new AuthFailure('Photo introuvable ou trop volumineuse (maximum 4 Mo).');
    }
    const bytes=Array.create('byte',file.length());
    const input=new java.io.DataInputStream(new java.io.FileInputStream(file));
    try { input.readFully(bytes); } finally { input.close(); }
    const content=(ArrayBuffer as typeof ArrayBuffer & { from(buffer: java.nio.ByteBuffer): ArrayBuffer })
      .from(java.nio.ByteBuffer.wrap(bytes));
    const id=java.util.UUID.randomUUID().toString();
    await uploadHostedJpeg(session.user.id+'/'+id+'.jpg',session.access_token,content);
    const active=await this.getHostedSession();
    if (active.user.id!==session.user.id) throw new AuthFailure('La session a changé pendant le transfert.');
    return id;
  }

  async call<T>(method: string, route: string, body?: unknown, photo?: string): Promise<T> {
    if (hostedUrl) throw new AuthFailure('Cette opération n’est pas encore disponible dans le mode Supabase.');
    const headers: Record<string,string> = {};
    const token = this.token;
    if (token) headers.Authorization = 'Bearer ' + token;
    let content: any;
    if (photo) {
      const boundary = 'secondmain-' + java.util.UUID.randomUUID().toString();
      headers['Content-Type'] = 'multipart/form-data; boundary=' + boundary;
      const bytes = new java.io.ByteArrayOutputStream();
      const append = (text: string) => {
        const array = new java.lang.String(text).getBytes('UTF-8');
        bytes.write(array, 0, array.length);
      };
      for (const [key,value] of Object.entries(body ?? {})) {
        if (value != null) append('--' + boundary + '\r\nContent-Disposition: form-data; name="' + key + '"\r\n\r\n' + value + '\r\n');
      }
      append('--' + boundary + '\r\nContent-Disposition: form-data; name="photo"; filename="photo.jpg"\r\nContent-Type: image/jpeg\r\n\r\n');
      const file = new java.io.File(photo);
      if (!file.isFile() || file.length() > 4 * 1024 * 1024) throw new AuthFailure('Photo introuvable ou trop volumineuse.');
      const raw = Array.create('byte', file.length());
      const input = new java.io.DataInputStream(new java.io.FileInputStream(file));
      try { input.readFully(raw); } finally { input.close(); }
      bytes.write(raw, 0, raw.length);
      append('\r\n--' + boundary + '--\r\n');
      const buffer = java.nio.ByteBuffer.wrap(bytes.toByteArray());
      content = (ArrayBuffer as typeof ArrayBuffer & { from(bytes: java.nio.ByteBuffer): ArrayBuffer }).from(buffer);
    } else if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      content = JSON.stringify(body);
    }
    let response;
    try {
      response = await Http.request({ url: apiUrl + route, method, headers, content, timeout: 10000, dontFollowRedirects:true });
    } catch {
      throw new AuthFailure('Connexion au serveur impossible. Vérifiez le réseau et réessayez.');
    }
    if (response.statusCode >= 400) {
      let message = 'Le serveur est momentanément indisponible.';
      try { message = response.content.toJSON().error || message; } catch {}
      if (response.statusCode === 401 && token && token === this.token) {
        this.clear();
        this.invalidation.update(value => value + 1);
      }
      throw new AuthFailure(message);
    }
    return response.statusCode === 204 ? undefined : response.content.toJSON();
  }

  async photo(id?: string): Promise<string> {
    if (hostedUrl) return this.supabasePhoto(id);
    if (!id || !/^[a-f0-9-]{36}$/i.test(id)) return '';
    const target = path.join(knownFolders.temp().path, 'secondmain-api-photo-' + id);
    const token = this.token;
    if (!token) return '';
    if (File.exists(target) && this.downloaded.has(target)) return target;
    try {
      const response = await Http.request({
        url: apiUrl + '/photos/' + id, method: 'GET', timeout: 10000, dontFollowRedirects:true, headers: { Authorization:'Bearer ' + token },
      });
      if (response.statusCode !== 200 || token !== this.token) return '';
      response.content.toFile(target);
      this.downloaded.add(target);
      return target;
    } catch {
      return '';
    }
  }

  private readonly downloaded = new Set<string>();

  private async supabasePhoto(id?: string) {
    if (!id || !/^[a-f0-9-]{36}$/i.test(id)) return '';
    const target=path.join(knownFolders.temp().path,'secondmain-api-photo-'+id);
    if (this.downloaded.has(target) && File.exists(target)) return target;
    try {
      const session=await this.getHostedSession();
      const rows=await this.hosted<{object_path:string}[]>('GET','/rest/v1/photos?select=object_path&id=eq.'+id);
      if (!rows.length || session!==this.hostedSession) return '';
      const encoded=rows[0].object_path.split('/').map(segment=>encodeURIComponent(segment)).join('/');
      const res=await hostedPhoto(encoded,session.access_token);
      if (res.statusCode!==200 || session!==this.hostedSession) return '';
      res.content.toFile(target);
      this.downloaded.add(target);
      return target;
    } catch { return ''; }
  }

  private keystore() {
    const store = java.security.KeyStore.getInstance('AndroidKeyStore');
    store.load(null as java.security.KeyStore.LoadStoreParameter);
    return store;
  }

  save(token: string) {
    const store = this.keystore();
    if (!store.containsAlias(KEY)) {
      const generator = javax.crypto.KeyGenerator.getInstance('AES', 'AndroidKeyStore');
      // Le pont Android exige un véritable tableau Java pour ces arguments varargs.
      const modes = Array.create('java.lang.String', 1);
      const paddings = Array.create('java.lang.String', 1);
      modes[0] = 'GCM';
      paddings[0] = 'NoPadding';
      generator.init(new android.security.keystore.KeyGenParameterSpec.Builder(KEY, 3)
        .setBlockModes(modes).setEncryptionPaddings(paddings).build());
      generator.generateKey();
    }
    const codec = javax.crypto.Cipher.getInstance('AES/GCM/NoPadding');
    codec.init(javax.crypto.Cipher.ENCRYPT_MODE, store.getKey(KEY, null));
    codec.updateAAD(new java.lang.String(hostedUrl || apiUrl).getBytes('UTF-8'));
    const b64 = (value: androidNative.Array<number>) => android.util.Base64.encodeToString(value, android.util.Base64.NO_WRAP);
    const encrypted = codec.doFinal(new java.lang.String(token).getBytes('UTF-8'));
    ApplicationSettings.setString(TOKEN, b64(codec.getIV()) + ':' + b64(encrypted));
    this.token = token;
  }

  restore() {
    const saved = ApplicationSettings.getString(TOKEN, '');
    if (!saved) return false;
    try {
      const [iv, encrypted] = saved.split(':').map(value => android.util.Base64.decode(value, android.util.Base64.DEFAULT));
      const codec = javax.crypto.Cipher.getInstance('AES/GCM/NoPadding');
      codec.init(javax.crypto.Cipher.DECRYPT_MODE, this.keystore().getKey(KEY, null), new javax.crypto.spec.GCMParameterSpec(128, iv));
      codec.updateAAD(new java.lang.String(hostedUrl || apiUrl).getBytes('UTF-8'));
      this.token = new java.lang.String(codec.doFinal(encrypted), 'UTF-8').toString();
      if (hostedUrl) this.hostedSession = JSON.parse(this.token);
      return true;
    } catch {
      this.clear();
      return false;
    }
  }

  clear() {
    this.token = '';
    this.hostedSession = undefined;
    ApplicationSettings.remove(TOKEN);
    for (const target of this.downloaded) File.fromPath(target).removeSync(() => {});
    this.downloaded.clear();
  }
}
