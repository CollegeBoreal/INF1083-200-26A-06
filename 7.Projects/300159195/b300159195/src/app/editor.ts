import { ApplicationSettings, File, ImageSource, knownFolders, path } from '@nativescript/core';
import { create, ImagePickerMediaType } from '@nativescript/imagepicker';
import { Api, Rules, newId } from './api';
import { pickVideo } from './video';
export interface ListingRules extends Rules {
  video_bytes?: number;
}
interface Pic {
  id?: number;
  local?: string;
  src: string;
}
export class Editor {
  id = 0;
  revision = 0;
  request_id = newId();
  title = '';
  price = '';
  city = '';
  category = '';
  item_condition = '';
  description = '';
  handoff = 'pickup';
  negotiable = false;
  extras: Record<string, string> = {};
  photos: Pic[] = [];
  videoLocal = '';
  private keptVideo = false;
  private removedVideo = false;
  get videoSource(): string {
    if (this.videoLocal) return this.videoLocal;
    return this.keptVideo && !this.removedVideo ? this.api.url + '?op=video&id=' + this.id : '';
  }
  async selectVideo() {
    const file = await pickVideo(this.rules.video_bytes, !this.id);
    if (!file) return;
    this.clearLocalVideo();
    this.videoLocal = file;
    this.save();
  }
  private clearLocalVideo() {
    if (this.videoLocal) new java.io.File(this.videoLocal).delete();
    this.videoLocal = '';
  }
  removeVideo() {
    this.clearLocalVideo();
    this.removedVideo = true;
    this.save();
  }
  constructor(
    private api: Api,
    private key: string,
    public rules: ListingRules,
    city: string,
    item?: any,
  ) {
    this.city = city;
    if (item) {
      for (const k of [
        'id',
        'revision',
        'title',
        'city',
        'category',
        'item_condition',
        'description',
        'handoff',
        'extras',
      ])
        this[k] = item[k];
      this.keptVideo = !!item.has_video;
      this.price = String(item.price);
      this.negotiable = !!Number(item.negotiable);
      this.photos = item.photos.map((p) => ({ id: p.id, src: api.photo(p.id) }));
    } else {
      try {
        const d = JSON.parse(ApplicationSettings.getString(key, 'null'));
        if (d) {
          for (const k of Object.keys(this.fields())) if (k in d) this[k] = d[k];
          if (this.videoLocal && !File.exists(this.videoLocal)) this.videoLocal = '';
          this.photos = this.photos.filter((p) => p.local && File.exists(p.local));
        }
      } catch {
        ApplicationSettings.remove(key);
      }
    }
  }
  fields() {
    return {
      request_id: this.request_id,
      title: this.title,
      price: this.price,
      city: this.city,
      category: this.category,
      item_condition: this.item_condition,
      description: this.description,
      handoff: this.handoff,
      negotiable: this.negotiable,
      extras: this.extras,
      photos: this.photos,
      videoLocal: this.videoLocal,
    };
  }
  save() {
    if (!this.id) ApplicationSettings.setString(this.key, JSON.stringify(this.fields()));
  }
  cleanup(p: Pic) {
    if (p.local && File.exists(p.local))
      File.fromPath(p.local)
        .remove()
        .catch(() => {});
  }
  remove(i: number) {
    const [p] = this.photos.splice(i, 1);
    this.cleanup(p);
    this.save();
  }
  move(i: number, to: number) {
    if (to < 0 || to >= this.photos.length) return;
    const [p] = this.photos.splice(i, 1);
    this.photos.splice(to, 0, p);
    this.save();
  }
  async add() {
    const left = this.rules.max_photos - this.photos.length;
    if (left < 1) return;
    const picker = create({
      mode: left === 1 ? 'single' : 'multiple',
      maximumNumberOfSelection: left,
      mediaType: ImagePickerMediaType.Image,
      android: { use_photo_picker: true },
    });
    if (!(await picker.authorize()).authorized) throw new Error('Autorisez l’accès à la galerie.');
    const picked = await picker.present();
    const folder = knownFolders.documents().getFolder('photos-brouillons');
    for (const p of picked.slice(0, left)) {
      p.asset.options = { width: 1440, height: 1440, keepAspectRatio: true };
      const img = await ImageSource.fromAsset(p.asset);
      const file = path.join(folder.path, newId() + '.jpg');
      if (!(await img.saveToFileAsync(file, 'jpg', 80))) throw new Error('Photo illisible.');
      if (File.fromPath(file).size > this.rules.photo_bytes) {
        this.cleanup({ local: file, src: file });
        throw new Error('Photo trop volumineuse.');
      }
      this.photos.push({ src: file, local: file });
      this.save();
    }
  }
  validate() {
    if (this.photos.length < this.rules.min_photos)
      throw new Error('Ajoutez au moins ' + this.rules.min_photos + ' photo(s).');
    if (
      !this.title.trim() ||
      !this.city.trim() ||
      !this.description.trim() ||
      !this.category ||
      !this.item_condition
    )
      throw new Error('Complétez le titre, la ville, la description, la catégorie et l’état.');
    if (!/^\d{1,8}([.,]\d{1,2})?$/.test(this.price))
      throw new Error('Prix invalide. Utilisez 0 pour un don.');
  }
  async publish() {
    this.validate();
    const photos = [];
    for (const p of this.photos)
      photos.push(
        p.id
          ? { id: p.id }
          : {
              data: android.util.Base64.encodeToString(
                java.nio.file.Files.readAllBytes(new java.io.File(p.local).toPath()),
                android.util.Base64.NO_WRAP,
              ),
            },
      );
    const { videoLocal, ...fields } = this.fields();
    const video = videoLocal
      ? { video: android.util.Base64.encodeToString(
          java.nio.file.Files.readAllBytes(new java.io.File(videoLocal).toPath()), android.util.Base64.NO_WRAP) }
      : this.removedVideo ? { video: null } : {};
    const item = await this.api.call('publish', {
      ...fields,
      ...video,
      id: this.id,
      revision: this.revision,
      photos,
    });
    if (!this.id) ApplicationSettings.remove(this.key);
    this.photos.forEach((p) => this.cleanup(p));
    this.clearLocalVideo();
    return item;
  }
}
