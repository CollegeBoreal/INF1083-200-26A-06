import { ApplicationSettings, Http, Utils } from '@nativescript/core';
declare const ca: any;
export const bridge = () => ca.marchelocal.app.ChatService;
export const ctx = () => Utils.android.getApplicationContext();
export const newId = () => java.util.UUID.randomUUID().toString();
export const money = (v: string | number) =>
  Number(v) === 0 ? 'Gratuit' : Number(v).toLocaleString('fr-CA', { maximumFractionDigits: 2 }) + ' $';
export interface User {
  id: number;
  name: string;
  email: string;
  city: string;
}
export interface Rules {
  min_photos: number;
  max_photos: number;
  photo_bytes: number;
  title_max: number;
  description_max: number;
  categories: Record<string, string>;
  conditions: Record<string, string>;
  handoffs: Record<string, string>;
  fields: Record<string, Record<string, { label: string; type: string; required?: boolean }>>;
}
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export class Api {
  
  url = ApplicationSettings.getString('api', 'https://144.91.115.199/api/islem/public/index.php');

  token: string = bridge().read(ctx());
  session(t: string) {
    bridge().save(ctx(), t);
    this.token = t;
  }
  photo(id: number) {
    return this.url + '?op=photo&id=' + id;
  }
  setUrl(v: string) {
    v = v.trim();
    if (
      !/^https:\/\/[a-z0-9.-]+(:\d+)?\/[\w./%~-]*index\.php$/i.test(v) &&
      !/^http:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?\/[\w./%~-]*index\.php$/.test(v)
    )
      throw new Error('Utilisez une adresse HTTPS qui se termine par index.php, ou HTTP en local.');
    this.url = v;
    ApplicationSettings.setString('api', v);
  }
  async call(op: string, body?: any, params: Record<string, unknown> = {}) {
    const query = Object.entries({ op, ...params })
      .map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(String(v)))
      .join('&');
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (this.token) headers.Authorization = 'Bearer ' + this.token;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    let res;
    try {
      res = await Http.request({
        url: this.url + '?' + query,
        method: body === undefined ? 'GET' : 'POST',
        headers,
        content: body === undefined ? undefined : JSON.stringify(body),
        timeout: 30000,
        dontFollowRedirects: true,
      });
    } catch {
      throw new ApiError(0, 'Serveur inaccessible. Vérifiez la connexion et l’adresse de l’API.');
    }
    let r;
    try {
      r = res.content.toJSON();
    } catch {
      throw new ApiError(res.statusCode, 'Réponse invalide. Vérifiez l’adresse de index.php.');
    }
    if (!r?.ok) throw new ApiError(res.statusCode, r?.error || 'Impossible de traiter la demande.');
    return r.data;
  }
}
