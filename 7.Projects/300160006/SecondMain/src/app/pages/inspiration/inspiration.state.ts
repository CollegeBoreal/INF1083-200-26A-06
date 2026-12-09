import { computed, inject, Injectable, signal } from '@angular/core';
import { Garment, DECO, GARMENT_TYPES, ROOMS } from '../../models/models';
import { NavigationState } from '../../navigation.state';
import { StoreService } from '../../services/store.service';
import { PhotosService } from '../../services/photos.service';
import { choose, normalize, prompt } from '../../shared/ui-helpers';
import { Dialogs } from '@nativescript/core';
import { CommunityState } from '../community/community.state';
import { Outfit } from '../../models/models';

const NEUTRAL = ['blanc', 'noir', 'beige', 'marron', 'gris', 'bleu marine', 'jean', 'crème'];

@Injectable()
export class InspirationState {
  private readonly store = inject(StoreService);
  private readonly photos = inject(PhotosService);
  private readonly navigation = inject(NavigationState);
  private readonly community = inject(CommunityState);
  readonly data = this.store.state;

  readonly types = GARMENT_TYPES;

  readonly deco = DECO;

  readonly styles = Object.keys(DECO) as (keyof typeof DECO)[];

  readonly garmentType = signal('');
  readonly garmentQuery = signal('');
  readonly garmentSeason = signal('');
  readonly seasons = ['Toute saison', 'Printemps', 'Été', 'Automne', 'Hiver'];
  readonly editingOutfit = signal<number | undefined>(undefined);

  readonly selected = signal<number[]>([]);

  readonly garments = computed(() => this.data().wardrobe.filter(g =>
    (!this.garmentType() || this.garmentType() === g.type) &&
    (!this.garmentSeason() || this.garmentSeason() === g.season) &&
    normalize(g.name + ' ' + g.color).includes(normalize(this.garmentQuery()))));

  readonly pieces = computed(() => this.data().wardrobe.filter(g => this.selected().includes(g.id)));

  readonly advice = computed(() => {
    const colors = [...new Set(this.pieces().map(g => normalize(g.color)).filter(c => c && !NEUTRAL.includes(c)))];
    if (colors.length > 1) return 'Pour une tenue plus cohérente, associez une seule couleur vive à des tons neutres.';
    return colors.length ? 'Les tons neutres mettent en valeur la couleur ' + colors[0] + '.' : 'Les tons neutres de cette tenue s’accordent facilement.';
  });

  readonly roomStyle = signal<keyof typeof DECO>((this.data().rooms[0]?.style as keyof typeof DECO) || 'Minimaliste');

  readonly roomId = signal<number | undefined>(undefined);

  readonly room = computed(() => this.data().rooms.find(item => item.id === this.roomId()) ?? this.data().rooms[0]);

  outfitNames(pieces: Garment[]) { return pieces.map(piece => piece.name).join(' + '); }

  async addGarment() {
    const name = await prompt('Nom du vêtement');
    if (!name) return;
    const type = await choose('Type de vêtement', GARMENT_TYPES);
    if (!type) return;
    const color = await prompt('Couleur du vêtement');
    if (!color) return;
    const season = await choose('Saison', this.seasons);
    const photo = await this.photos.pick();
    if (!photo) return;
    const saved = await this.store.savePersonal({ wardrobe: [...this.data().wardrobe, { id: this.store.id(), name, type, color, season, photo }] });
    if (this.store.remoteMode || !saved) this.store.releasePhotos([photo]);
    if (!saved) return;
    this.garmentType.set('');
  }

  async filterSeason() {
    const value = await choose('Saison', ['Toutes les saisons',...this.seasons]);
    if (value) this.garmentSeason.set(value === 'Toutes les saisons' ? '' : value);
  }

  async garmentOptions(garment: Garment) {
    const action = await choose(garment.name,['Modifier','Supprimer']);
    if (action === 'Modifier') {
      const name = await prompt('Nom du vêtement',garment.name);
      if (!name) return;
      const type = await choose('Type de vêtement',GARMENT_TYPES);
      if (!type) return;
      const color = await prompt('Couleur du vêtement',garment.color);
      if (!color) return;
      const season = await choose('Saison',this.seasons);
      if (season) await this.store.savePersonal({ wardrobe:this.data().wardrobe.map(item => item.id === garment.id ? { ...item,name,type,color,season } : item) });
    } else if (action === 'Supprimer' && await this.confirmDelete(garment.name)) {
      if (await this.store.savePersonal({ wardrobe:this.data().wardrobe.filter(item => item.id !== garment.id) })) {
        this.selected.update(ids => ids.filter(id => id !== garment.id));
      }
    }
  }

  private confirmDelete(name: string) {
    return Dialogs.confirm({ title:'Supprimer cet élément ?',message:name,okButtonText:'Supprimer',cancelButtonText:'Annuler' });
  }

  editOutfit(outfit: Outfit) {
    this.editingOutfit.set(outfit.id);
    this.selected.set(outfit.pieces.map(piece => piece.id));
    if (this.navigation.screen() !== 'Ma garde-robe') this.navigation.open('Ma garde-robe');
  }

  async removeOutfit(outfit: Outfit) {
    if (await this.confirmDelete(outfit.name)) {
      if (await this.store.savePersonal({ outfits:this.data().outfits.filter(item => item.id !== outfit.id) }) &&
          this.editingOutfit() === outfit.id) this.clearOutfit();
    }
  }

  clearOutfit() {
    this.selected.set([]);
    this.editingOutfit.set(undefined);
  }

  askOutfit() {
    this.community.newPost('Mode','Que pensez-vous de cette tenue ? ' + this.outfitNames(this.pieces()));
  }

  askRoom() {
    this.community.newPost('Déco','Quels conseils pour une ambiance ' + this.roomStyle().toLowerCase() + ' ?');
  }

  toggleGarment(id: number) {
    this.selected.update(ids => ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]);
  }

  async saveOutfit() {
    const pieces = this.pieces();
    if (!pieces.length) return;
    const editing = this.data().outfits.find(item => item.id === this.editingOutfit());
    const name = await prompt('Nom de la tenue', editing?.name || this.outfitNames(pieces));
    if (!name) return;
    const outfit = { id:editing?.id ?? this.store.id(), name, pieces };
    const outfits = editing ? this.data().outfits.map(item => item.id === editing.id ? outfit : item) : [outfit,...this.data().outfits];
    if (await this.store.savePersonal({ outfits })) this.clearOutfit();
  }

  async addRoom() {
    const type = await choose('Type de pièce', ROOMS);
    if (!type) return;
    const name = await prompt('Nom de la pièce', type);
    if (!name) return;
    const photo = await this.photos.pick();
    if (!photo) return;
    const room = { id: this.store.id(), name, type, style: this.roomStyle(), photo };
    const saved = await this.store.savePersonal({ rooms: [room, ...this.data().rooms] });
    if (this.store.remoteMode || !saved) this.store.releasePhotos([photo]);
    if (saved) this.roomId.set(this.store.remoteMode ? this.data().rooms[0]?.id : room.id);
  }

  selectRoom(id: number, style: string) {
    this.roomId.set(id);
    this.roomStyle.set(style as keyof typeof DECO);
  }

  async changeStyle(style: keyof typeof DECO) {
    const previous = this.roomStyle();
    this.roomStyle.set(style);
    const room = this.room();
    if (room && !(await this.store.savePersonal({ rooms: this.data().rooms.map(item => item.id === room.id ? { ...item, style } : item) }))) this.roomStyle.set(previous);
  }

  saveIdea(idea: string) {
    const ideas = this.data().ideas;
    void this.store.savePersonal({ ideas: ideas.includes(idea) ? ideas.filter(item => item !== idea) : [...ideas, idea] });
  }

  resetSelection() {
    this.clearOutfit();
    this.roomId.set(undefined);
    this.roomStyle.set("Minimaliste");
  }
}
