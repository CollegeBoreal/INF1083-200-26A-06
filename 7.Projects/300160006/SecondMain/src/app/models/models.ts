export const CATS = ['Vêtements', 'Chaussures', 'Accessoires', 'Meubles', 'Décoration', 'Cuisine', 'Électronique', 'Électroménager', 'Livres', 'Sport et loisirs', 'Enfants et bébés', 'Autres objets'];
export const STATES = ['Neuf', 'Très bon état', 'Bon état', 'État acceptable'];
export const TOPICS = ['Mode', 'Déco', 'Conseils', 'DIY'];
export const GARMENT_TYPES = ['Hauts', 'Bas', 'Chaussures', 'Accessoires'];
export const ROOMS = ['Salon', 'Chambre', 'Cuisine', 'Autre espace'];
export const TRANSACTIONS = ['Vente', 'Échange'] as const;
export type Transaction = typeof TRANSACTIONS[number];

export interface Article {
  id: number;
  name: string;
  price: number;
  state: string;
  cat: string;
  type: Transaction;
  city: string;
  desc: string;
  photos: string[];
  size?: string;
  seller?: string;
  sellerId?: string;
  own?: boolean;
  sold?: boolean;
}
export interface Post {
  id: number;
  author: string;
  text: string;
  likes: number;
  comments: string[];
  topic: string;
  photo?: string;
  avatar?: string;
  own?: boolean;
  liked?: boolean;
  saved?: boolean;
  advice?: boolean;
  createdAt?: number;
}
export interface Garment {
  id: number;
  name: string;
  type: string;
  color: string;
  season?: string;
  photo: string;
}
export interface Outfit { id: number; name: string; pieces: Garment[]; }
export interface Room { id: number; name: string; type: string; style: string; photo: string; }
export interface Profile { name: string; city: string; bio: string; photo: string; }

export const photo = (name: string) => '~/assets/photos/' + name + '.jpg';
export const DECO = {
  Minimaliste: { colors: ['#F7F2EA', '#E7D9C8', '#AAA6A0'], tips: 'Dégagez les surfaces, privilégiez les lignes simples et ajoutez une plante.', cat: 'Meubles' },
  Bohème: { colors: ['#BC775A', '#C6A154', '#777951'], tips: 'Superposez des textiles et ajoutez un panier tressé ou une plante suspendue.', cat: 'Décoration' },
  Moderne: { colors: ['#303033', '#F7F2EA', '#98715D'], tips: 'Choisissez un éclairage sculptural et gardez les lignes du mobilier épurées.', cat: 'Meubles' },
  Vintage: { colors: ['#6A4935', '#EFE1CB', '#3D5541'], tips: 'Associez du bois chaleureux à des objets anciens restaurés.', cat: 'Décoration' },
};
