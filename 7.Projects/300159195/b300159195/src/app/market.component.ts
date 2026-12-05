import {
  Component,
  NO_ERRORS_SCHEMA,
  ChangeDetectorRef,
  ViewChild,
  ElementRef,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { Application, ApplicationSettings, Dialogs, Page, ScrollView } from '@nativescript/core';
import { Api, ApiError, User, ctx, bridge, money, newId } from './api';
import { Editor, ListingRules } from './editor';
import { playVideo } from './video';

type Screen =
  | 'explore'
  | 'favorites'
  | 'publish'
  | 'mine'
  | 'detail'
  | 'preview'
  | 'auth'
  | 'profile'
  | 'inbox'
  | 'chat'
  | 'server';
interface Place {
  screen: Screen;
  id?: number;
  buyer?: number;
}
@Component({
  selector: 'ml-market',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './market.component.html',
})
export class MarketComponent implements OnInit, OnDestroy {
  api = new Api();
  rules: ListingRules;
  user: (User & { phone?: string }) = null;
  place: Place = { screen: 'explore' };
  history: Place[] = [];
  tabs = [
    { key: 'explore', name: 'Explorer', icon: 'explore' },
    { key: 'favorites', name: 'Favoris', icon: 'heart' },
    { key: 'publish', name: 'Publier', icon: 'publish' },
    { key: 'inbox', name: 'Messages', icon: 'chat' },
    { key: 'profile', name: 'Profil', icon: 'user' },
  ];
  titles = {
    explore: 'MarchéLocal',
    favorites: 'Mes favoris',
    publish: 'Publier',
    mine: 'Mes annonces',
    detail: 'Annonce',
    preview: 'Aperçu',
    auth: 'Mon compte',
    profile: 'Mon profil',
    inbox: 'Messagerie',
    chat: 'Conversation',
    server: 'Serveur',
  };
  money = money;
  busy = false;
  error = '';
  notice = '';
  items: any[] = [];
  more = false;
  filters = { q: '', category: '', city: '', max: '' };
  filterOpen = false;
  item: any;
  photoIndex = 0;
  editor: Editor;
  auth = 'login';
  form = { phone: '', name: '', city: '', email: '', password: '', code: '' };
  serverUrl = this.api.url;
  threads: any[] = [];
  unread = 0;
  thread: any;
  messages: any[] = [];
  chatText = '';
  older = false;
  private timer: any;
  private syncing = false;
  private awake = true;
  private dead = false;
  private sentToken = '';
  private wanted: any;
  private retryText = '';
  private clientId = '';
  @ViewChild('chatScroll') chatScroll?: ElementRef<ScrollView>;
  constructor(
    private cd: ChangeDetectorRef,
    page: Page,
  ) {
    page.actionBarHidden = true;
  }
  get screen() {
    return this.place.screen;
  }
  get primary() {
    return this.tabs.some((t) => t.key === this.screen);
  }
  get rows() {
    const rows = [];
    for (let i = 0; i < this.items.length; i += 2) rows.push(this.items.slice(i, i + 2));
    return rows;
  }
  get extraFields() {
    return Object.entries(this.rules?.fields[this.editor?.category] || {}).map(([key, f]) => ({
      key,
      ...f,
    }));
  }
  entries(m: any) {
    return Object.entries(m || {}).map(([key, label]) => ({ key, label: String(label) }));
  }
  icon(k: string, s = 'base') {
    return '~/assets/icons/' + k + '-' + s + '.png';
  }
  mark() {
    if (!this.dead) {
      bridge().setVisible(
        this.awake && this.screen === 'chat' ? this.place.id + '-' + this.place.buyer : '',
      );
      this.cd.markForCheck();
    }
  }
  async task(fn: () => Promise<any>) {
    if (this.busy) return;
    this.busy = true;
    this.error = '';
    this.notice = '';
    this.mark();
    try {
      await fn();
    } catch (e) {
      if (e instanceof ApiError && e.status === 401 && this.api.token) {
        this.clearSession();
        this.auth = 'login';
        this.go({ screen: 'auth' });
      }
      this.error = e.message || 'Une erreur est survenue.';
    } finally {
      this.busy = false;
      this.mark();
    }
  }
  go(p: Place, remember = true) {
    if (remember) this.history.push(this.place);
    this.place = p;
    this.resetScroll();
    this.error = '';
    this.notice = '';
    this.mark();
  }
  async guarded(fn: () => Promise<void>) {
    if (this.user) {
      await fn();
      return;
    }
    this.auth = 'login';
    this.form.password = '';
    this.go({ screen: 'auth' });
  }
  back() {
    this.task(async () => {
      if (this.screen === 'publish' && this.publishStep === 2) { this.setPublishStep(1); return; }
      this.place = this.history.pop() || { screen: 'explore' };
      if (['explore', 'favorites', 'mine'].includes(this.screen)) await this.load();
      if (this.screen === 'inbox') await this.refreshInbox();
    });
  }
  hardwareBack = (e: any) => {
    if (this.screen !== 'explore' || this.history.length) {
      e.cancel = true;
      this.back();
    }
  };
  pause = () => {
    this.awake = false;
    bridge().setVisible('');
    this.editor?.save();
  };
  resume = () => {
    this.awake = true;
    this.intent(
      (Application.android.foregroundActivity || Application.android.startActivity)?.getIntent(),
    );
    this.tick();
  };
  onIntent = (e: any) => {
    this.intent(e.intent);
    this.tick();
  };
  intent(i: any) {
    if (!i?.hasExtra('listing')) return;
    this.wanted = {
      id: Number(i.getStringExtra('listing')),
      buyer: Number(i.getStringExtra('buyer')),
      recipient: Number(i.getStringExtra('recipient')),
    };
    i.removeExtra('listing');
  }
  async ngOnInit() {
    Application.android.on('activityBackPressed', this.hardwareBack);
    Application.android.on('activityNewIntent', this.onIntent);
    Application.on(Application.suspendEvent, this.pause);
    Application.on(Application.resumeEvent, this.resume);
    this.intent(
      (Application.android.foregroundActivity || Application.android.startActivity)?.getIntent(),
    );
    await this.task(() => this.init());
    this.timer = setInterval(() => this.tick(), 4500);
    this.tick();
  }
  ngOnDestroy() {
    this.dead = true;
    clearInterval(this.timer);
    Application.android.off('activityBackPressed', this.hardwareBack);
    Application.android.off('activityNewIntent', this.onIntent);
    Application.off(Application.suspendEvent, this.pause);
    Application.off(Application.resumeEvent, this.resume);
  }
  async init() {
    this.rules = await this.api.call('options');
    if (this.api.token) {
      try {
        this.user = await this.api.call('me');
        this.pushSetup();
      } catch (e) {
        if (e.status === 401) this.clearSession();
        else throw e;
      }
    }
    await this.load();
  }
  clearSession() {
    this.api.session('');
    this.user = null;
    this.sentToken = '';
    this.editor = null;
    this.messages = [];
    this.threads = [];
    this.thread = null;
    this.unread = 0;
    this.form = { phone: '', name: '', city: '', email: '', password: '', code: '' };
  }
  pushSetup() {
    bridge().register(ctx());
    const a = Application.android.foregroundActivity || Application.android.startActivity;
    if (a && android.os.Build.VERSION.SDK_INT >= 33 && !ApplicationSettings.getBoolean('asked', false)) {
      ApplicationSettings.setBoolean('asked', true);
      a.requestPermissions(['android.permission.POST_NOTIFICATIONS'], 321);
    }
  }
  async load(append = false) {
    if (!this.rules) this.rules = await this.api.call('options');
    const p: any = this.screen === 'explore' ? { ...this.filters } : {};
    if (append && this.items.length) p.before = this.items[this.items.length - 1].id;
    else {
      this.items = [];
      this.more = false;
    }
    const r = await this.api.call(this.screen, undefined, p);
    this.items = append ? [...this.items, ...r.items] : r.items;
    this.more = r.more;
  }
  @ViewChild('contentScroll') contentScroll?: ElementRef<ScrollView>;
  resetScroll() {
    this.contentScroll?.nativeElement.scrollToVerticalOffset(0, false);
  }
  publishStep = 1;
  setPublishStep(step: number) {
    this.publishStep = step;
    this.resetScroll();
  }
  nextDetails() {
    this.task(async () => {
      if (this.editor.photos.length < this.rules.min_photos)
        throw new Error('Ajoutez les photos requises avant de continuer.');
      this.setPublishStep(2);
    });
  }
  tab(key: string) {
    if (key === 'profile') return this.account();
    if (key === 'inbox') return this.inbox();
    this.task(async () => {
      const show = async () => {
        this.history = key === 'mine' ? [{ screen: 'profile' }] : [];
        this.go({ screen: key as Screen }, false);
        if (key === 'publish') await this.prepareEditor();
        else await this.load();
      };
      if (key === 'explore') await show();
      else await this.guarded(show);
    });
  }
  search(more = false) {
    this.task(() => this.load(more));
  }
  openItem(id: number) {
    this.task(async () => {
      this.item = await this.api.call('listing', undefined, { id });
      this.photoIndex = 0;
      this.go({ screen: 'detail', id });
    });
  }
  favorite(r: any) {
    this.task(() =>
      this.guarded(async () => {
        const value = !Number(r.saved);
        await this.api.call('favorite', { id: r.id, saved: value });
        r.saved = value ? 1 : 0;
        if (this.screen === 'favorites') await this.load();
        else this.notice = value ? 'Ajouté aux favoris.' : 'Retiré des favoris.';
      }),
    );
  }
  loginMode(k: string) {
    this.auth = k;
    this.form.password = '';
    this.form.code = '';
    this.error = '';
    this.notice = '';
  }
  login() {
    this.task(async () => {
      const r = await this.api.call(this.auth, { ...this.form });
      if (this.auth === 'forgot') {
        this.loginMode('reset');
        this.notice = 'Si ce compte existe, un code a été envoyé.';
        return;
      }
      if (this.auth === 'reset') {
        this.loginMode('login');
        this.notice = 'Mot de passe modifié.';
        return;
      }
      this.api.session(r.token);
      this.user = r.user;
      this.form.password = '';
      this.pushSetup();
      this.sentToken = '';
      this.history = [];
      this.go({ screen: 'explore' }, false);
      await this.load();
    });
  }
  account() {
    this.task(() =>
      this.guarded(async () => {
        this.form.phone = this.user.phone || '';
        this.form.name = this.user.name;
        this.form.city = this.user.city;
        this.history = [];
        this.go({ screen: 'profile' }, false);
      }),
    );
  }
  saveProfile() {
    this.task(async () => {
      this.user = await this.api.call('profile', { name: this.form.name, city: this.form.city, phone: this.form.phone });
      this.notice = 'Profil enregistré.';
    });
  }
  logout() {
    this.task(async () => {
      await this.api.call('logout', {});
      this.clearSession();
      this.history = [];
      this.go({ screen: 'explore' }, false);
      await this.load();
    });
  }
  serverPage() {
    this.serverUrl = this.api.url;
    this.go({ screen: 'server' });
  }
  serverSave() {
    this.task(async () => {
      if (this.serverUrl.trim() !== this.api.url) {
        if (this.user) await this.api.call('logout', {});
        this.clearSession();
        this.api.setUrl(this.serverUrl);
      }
      this.history = [];
      this.go({ screen: 'explore' }, false);
      await this.init();
    });
  }
  async prepareEditor(item?: any) {
    this.publishStep = 1;
    this.rules = await this.api.call('options');
    this.editor = new Editor(
      this.api,
      'draft:' + this.api.url + ':' + this.user.id,
      this.rules,
      this.user.city,
      item,
    );
    if (this.screen !== 'publish') this.go({ screen: 'publish' });
  }
  edit() {
    this.task(() => this.prepareEditor(this.item));
  }
  async choose(k: 'category' | 'item_condition' | 'handoff') {
    const set =
      k === 'category'
        ? this.rules.categories
        : k === 'handoff'
          ? this.rules.handoffs
          : this.rules.conditions;
    const name = await Dialogs.action({
      title: 'Choisir',
      cancelButtonText: 'Annuler',
      actions: Object.values(set),
    });
    const v = Object.keys(set).find((i) => set[i] === name);
    if (v) {
      this.editor[k] = v;
      this.editor.save();
      this.mark();
    }
  }
  playVideo = playVideo;
  selectVideo() {
    this.task(() => this.editor.selectVideo());
  }
  photos() {
    this.task(() => this.editor.add());
  }
  preview() {
    this.task(async () => {
      this.editor.validate();
      this.editor.save();
      this.photoIndex = 0;
      this.go({ screen: 'preview' });
    });
  }
  publish() {
    this.task(async () => {
      this.item = await this.editor.publish();
      this.editor = null;
      this.history = [{ screen: 'mine' }];
      this.photoIndex = 0;
      this.go({ screen: 'detail', id: this.item.id }, false);
      this.notice = 'Annonce enregistrée.';
    });
  }
  mutate(op: string) {
    this.task(async () => {
      if (
        !(await Dialogs.confirm({
          title: op === 'sold' ? 'Marquer comme vendu ?' : 'Retirer l’annonce ?',
          message: this.item.title,
          okButtonText: 'Confirmer',
          cancelButtonText: 'Annuler',
        }))
      )
        return;
      await this.api.call(op, { id: this.item.id });
      this.history = [];
      this.go({ screen: 'mine' }, false);
      await this.load();
    });
  }
  share() {
    const i = new android.content.Intent(android.content.Intent.ACTION_SEND);
    i.setType('text/plain');
    i.putExtra(
      android.content.Intent.EXTRA_TEXT,
      this.item.title +
        ' · ' +
        money(this.item.price) +
        ' · ' +
        this.item.city +
        '\n' +
        this.item.description +
        '\nMarchéLocal · nº ' +
        this.item.id,
    );
    (Application.android.foregroundActivity || Application.android.startActivity).startActivity(
      android.content.Intent.createChooser(i, 'Partager l’annonce'),
    );
  }
  inbox() {
    this.task(() =>
      this.guarded(async () => {
        this.history = [];
        this.go({ screen: 'inbox' }, false);
        await this.refreshInbox();
      }),
    );
  }
  async refreshInbox() {
    const r = await this.api.call('inbox');
    this.threads = r.threads;
    this.unread = r.unread;
  }
  contact() {
    this.task(() => this.guarded(() => this.enter(this.item.id, this.user.id)));
  }
  openThread(t: any) {
    this.task(() => this.enter(t.listing_id, t.buyer_id));
  }
  async enter(id: number, buyer: number) {
    const r = await this.api.call('thread', { listing: id, buyer });
    this.go({ screen: 'chat', id, buyer });
    this.thread = r;
    this.messages = r.messages;
    this.older = r.messages.length === 50;
    this.chatText = '';
    this.clientId = '';
    this.bottom();
  }
  bottom() {
    setTimeout(() => {
      const v = this.chatScroll?.nativeElement;
      if (v) v.scrollToVerticalOffset(v.scrollableHeight, false);
    }, 100);
  }
  async refresh(p: Place) {
    const last = this.messages[this.messages.length - 1];
    const r = await this.api.call('thread', { listing: p.id, buyer: p.buyer, after: last?.id || 0 });
    if (p !== this.place) return;
    this.thread = r;
    const ids = new Set(this.messages.map((m) => m.id));
    const next = r.messages.filter((m) => !ids.has(m.id));
    if (next.length) {
      this.messages = [...this.messages, ...next];
      this.bottom();
    }
  }
  earlier() {
    this.task(async () => {
      const r = await this.api.call('thread', {
        listing: this.place.id,
        buyer: this.place.buyer,
        before: this.messages[0].id,
      });
      this.messages = [...r.messages, ...this.messages];
      this.older = r.messages.length === 50;
    });
  }
  send() {
    this.task(async () => {
      const body = this.chatText.trim();
      if (!body) return;
      if (!this.clientId || this.retryText !== body) {
        this.clientId = newId();
        this.retryText = body;
      }
      await this.api.call('send', {
        listing: this.place.id,
        buyer: this.place.buyer,
        body,
        client_id: this.clientId,
      });
      this.clientId = '';
      this.chatText = '';
      await this.refresh(this.place);
    });
  }
  async tick() {
    if (this.dead || !this.awake || this.syncing || this.busy || !this.user) return;
    this.syncing = true;
    const u = this.user.id;
    try {
      if (this.wanted?.recipient === u) {
        const w = this.wanted;
        this.wanted = null;
        await this.task(() => this.enter(w.id, w.buyer));
      }
      if (this.screen === 'chat') await this.refresh(this.place);
      const r = await this.api.call('inbox');
      if (this.user?.id !== u) return;
      this.unread = r.unread;
      if (this.screen === 'inbox') this.threads = r.threads;
      const token = bridge().device(ctx());
      if (token && token !== this.sentToken) {
        await this.api.call('device', { token });
        this.sentToken = token;
      }
    } catch (e) {
      if (e.status === 401 && this.user?.id === u) {
        this.clearSession();
        this.history = [];
        this.auth = 'login';
        this.go({ screen: 'auth' }, false);
        this.error = 'Session expirée.';
      }
    } finally {
      this.syncing = false;
      this.mark();
    }
  }
}
