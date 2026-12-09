import { Article, Garment, Post, Profile, photo } from '../models/models';

export const PROFILE: Profile = { name: 'Sophie', city: 'Toronto, Canada', bio: '', photo: photo('sophie') };
export const ARTICLES: Article[] = [
  { id: 1, name: 'Veste en jean', price: 20, state: 'Très bon état', cat: 'Vêtements', type: 'Vente', city: 'Toronto', desc: 'Portée quelques fois, aucun défaut apparent.', photos: [photo('denim')], size: 'M', seller: 'Sophie' },
  { id: 2, name: 'Chaise en bois', price: 25, state: 'Bon état', cat: 'Meubles', type: 'Vente', city: 'Toronto', desc: 'Chaise solide en bois naturel.', photos: [photo('chair')], seller: 'Marie' },
  { id: 3, name: 'Sac beige', price: 15, state: 'Très bon état', cat: 'Accessoires', type: 'Vente', city: 'Mississauga', desc: 'Sac tressé avec anses, très pratique.', photos: [photo('basket')], seller: 'Marie' },
  { id: 4, name: 'Baskets blanches', price: 0, state: 'Bon état', cat: 'Chaussures', type: 'Échange', city: 'Toronto', desc: 'Baskets claires en bon état, proposées en échange.', photos: [photo('sneakers')], size: '40', seller: 'Camille' },
  { id: 5, name: 'Vaisselle (16 pièces)', price: 15, state: 'Bon état', cat: 'Cuisine', type: 'Vente', city: 'Scarborough', desc: 'Ensemble en céramique.', photos: [photo('dishes')], seller: 'Camille' },
  { id: 6, name: 'Table de nuit', price: 40, state: 'Très bon état', cat: 'Meubles', type: 'Vente', city: 'Toronto', desc: 'Bois de manguier, 45 × 35 cm.', photos: [photo('night')], seller: 'Marie' },
  { id: 7, name: 'Pull en laine', price: 25, state: 'Très bon état', cat: 'Vêtements', type: 'Vente', city: 'Toronto', desc: 'Maille douce de couleur crème.', photos: [photo('sweater')], seller: 'Marie' },
  { id: 8, name: 'Sac en cuir', price: 35, state: 'Bon état', cat: 'Accessoires', type: 'Vente', city: 'Toronto', desc: 'Sac en cuir brun avec poignée.', photos: [photo('bag')], seller: 'Camille' },
];
export const POSTS: Post[] = [
  { id: 1, author: 'Sophie', text: "J’ai redécoré mon salon avec des meubles de seconde main. Qu’en pensez-vous ?", likes: 24, comments: ['Magnifique !', 'Ajoute du vert olive.'], topic: 'Déco', photo: photo('living'), avatar: photo('sophie') },
  { id: 2, author: 'Marie', text: 'Comment associer une chemise blanche et un pantalon beige ?', likes: 9, comments: ['Des mocassins marron !'], topic: 'Mode', photo: photo('outfit1') },
];
export const WARDROBE: Garment[] = [
  { id: 1, name: 'Chemise blanche', type: 'Hauts', color: 'blanc', photo: photo('shirt') },
  { id: 2, name: 'Pantalon beige', type: 'Bas', color: 'beige', photo: photo('pants') },
  { id: 3, name: 'Mocassins marron', type: 'Chaussures', color: 'marron', photo: photo('loafers') },
  { id: 4, name: 'Pull rouge', type: 'Hauts', color: 'rouge', photo: photo('red') },
];
