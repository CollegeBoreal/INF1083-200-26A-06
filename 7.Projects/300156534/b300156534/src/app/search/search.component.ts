import { FavoritesService } from '../shared/favorites.service'
import { Component, OnInit } from '@angular/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { Application, TextField } from '@nativescript/core'

interface SearchDestination {
  name: string
  country: string
  continent: string
  theme: string
  rating: string
  budget: string
  bestSeason: string
  description: string
}

@Component({
  standalone: false,
  selector: 'Search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class SearchComponent implements OnInit {
  searchQuery = ''
  quickTags = ['Nature', 'Culture', 'Ville', 'Histoire', 'Canada', 'Japon', 'Europe']

  allDestinations: SearchDestination[] = [
    {
      name: 'Kyoto',
      country: 'Japon',
      continent: 'Asie',
      theme: 'Culture & Temples',
      rating: '4.9',
      budget: '$$$',
      bestSeason: 'Printemps / Automne',
      description: 'Ancienne capitale impériale réputée pour ses temples, jardins zen et quartiers historiques.'
    },
    {
      name: 'Reykjavik',
      country: 'Islande',
      continent: 'Europe',
      theme: 'Nature & Aventure',
      rating: '4.9',
      budget: '$$$$',
      bestSeason: 'Été / Hiver (aurores)',
      description: 'Geysers, cascades puissantes, lagons géothermiques et paysages volcaniques.'
    },
    {
      name: 'Montréal',
      country: 'Canada',
      continent: 'Amérique du Nord',
      theme: 'Ville & Culture',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Juin à Septembre',
      description: 'Métropole vivante mêlant parcs panoramiques, cafés, festivals et quartiers animés.'
    },
    {
      name: 'Marrakech',
      country: 'Maroc',
      continent: 'Afrique',
      theme: 'Histoire & Soleil',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Mars à Mai / Automne',
      description: 'Médina classée, palais ciselés, souks parfumés et jardins paisibles.'
    },
    {
      name: 'Toronto',
      country: 'Canada',
      continent: 'Amérique du Nord',
      theme: 'Ville & Gastronomie',
      rating: '4.7',
      budget: '$$',
      bestSeason: 'Mai à Octobre',
      description: 'Grande métropole au bord du lac Ontario avec front de mer, musées et quartiers variés.'
    },
    {
      name: 'Rome',
      country: 'Italie',
      continent: 'Europe',
      theme: 'Histoire & Gastronomie',
      rating: '4.9',
      budget: '$$$',
      bestSeason: 'Avril à Juin / Septembre',
      description: 'Vestiges antiques, places animées, fontaines et cuisine italienne authentique.'
    },
    {
      name: 'Banff',
      country: 'Canada',
      continent: 'Amérique du Nord',
      theme: 'Nature & Montagne',
      rating: '4.9',
      budget: '$$$',
      bestSeason: 'Juin à Septembre',
      description: 'Lacs glaciaires turquoise au cœur des Rocheuses canadiennes et sommets alpins.'
    },
    {
      name: 'Paris',
      country: 'France',
      continent: 'Europe',
      theme: 'Culture & Art',
      rating: '4.8',
      budget: '$$$',
      bestSeason: 'Avril à Juin / Septembre',
      description: 'Grands musées, quais de Seine, avenues arborées et cafés de quartier.'
    },
    {
      name: 'Le Caire',
      country: 'Égypte',
      continent: 'Afrique',
      theme: 'Histoire & Antiquité',
      rating: '4.7',
      budget: '$$',
      bestSeason: 'Octobre à Mars',
      description: 'Monuments pharaoniques, musées majeurs, mosquées et rives du Nil.'
    },
    {
      name: 'Séoul',
      country: 'Corée du Sud',
      continent: 'Asie',
      theme: 'Ville & Modernité',
      rating: '4.9',
      budget: '$$',
      bestSeason: 'Printemps / Automne',
      description: 'Palais royaux, marchés nocturnes, quartiers design et gastronomie locale.'
    },
    {
      name: 'Cusco',
      country: 'Pérou',
      continent: 'Amérique du Sud',
      theme: 'Histoire & Montagne',
      rating: '4.9',
      budget: '$$',
      bestSeason: 'Mai à Septembre',
      description: 'Ancienne capitale inca dans les Andes, porte d’entrée vers la Vallée sacrée.'
    },
    {
      name: 'Queenstown',
      country: 'Nouvelle-Zélande',
      continent: 'Océanie',
      theme: 'Nature & Aventure',
      rating: '4.9',
      budget: '$$$',
      bestSeason: 'Novembre à Mars',
      description: 'Montagnes, lacs, fjords et grands sentiers de randonnée dans l’île du Sud.'
    },
    {
      name: 'Lisbonne',
      country: 'Portugal',
      continent: 'Europe',
      theme: 'Ville & Soleil',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Mai à Septembre',
      description: 'Collines lumineuses, tramways, miradouros et quartiers historiques sur le Tage.'
    },
    {
      name: 'Athènes',
      country: 'Grèce',
      continent: 'Europe',
      theme: 'Histoire & Mythologie',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Avril à Juin / Septembre',
      description: 'Acropole, sites archéologiques majeurs, collines et terrasses animées.'
    },
    {
      name: 'Ubud',
      country: 'Indonésie',
      continent: 'Asie',
      theme: 'Nature & Détente',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Mai à Septembre',
      description: 'Rizières en terrasses, forêts tropicales, cascades et temples balinais.'
    },
    {
      name: 'Vienne',
      country: 'Autriche',
      continent: 'Europe',
      theme: 'Culture & Musique',
      rating: '4.8',
      budget: '$$$',
      bestSeason: 'Printemps / Automne',
      description: 'Palais impériaux, musique classique, architecture et cafés historiques.'
    },
    {
      name: 'Vancouver',
      country: 'Canada',
      continent: 'Amérique du Nord',
      theme: 'Nature & Océan',
      rating: '4.8',
      budget: '$$$',
      bestSeason: 'Juin à Septembre',
      description: 'Entre océan Pacifique et montagnes boisées, parcs urbains et sentiers côtiers.'
    },
    {
      name: 'Istanbul',
      country: 'Turquie',
      continent: 'Europe / Asie',
      theme: 'Histoire & Culture',
      rating: '4.9',
      budget: '$$',
      bestSeason: 'Avril à Juin / Septembre',
      description: 'Dômes historiques, bazars couverts, quartiers animés et traversées du Bosphore.'
    },
    {
      name: 'Tokyo',
      country: 'Japon',
      continent: 'Asie',
      theme: 'Ville & Technologie',
      rating: '4.9',
      budget: '$$$',
      bestSeason: 'Printemps / Automne',
      description: 'Quartiers modernes, sanctuaires calmes, passages couverts et tables variées.'
    },
    {
      name: 'Florence',
      country: 'Italie',
      continent: 'Europe',
      theme: 'Culture & Renaissance',
      rating: '4.9',
      budget: '$$$',
      bestSeason: 'Avril à Juin / Septembre',
      description: 'Ruelles pavées, galeries d’art, places animées et collines toscanes.'
    },
    {
      name: 'Québec',
      country: 'Canada',
      continent: 'Amérique du Nord',
      theme: 'Histoire & Patrimoine',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Juin à Octobre',
      description: 'Ville fortifiée surplombant le Saint-Laurent avec architecture ancienne.'
    },
    {
      name: 'Barcelone',
      country: 'Espagne',
      continent: 'Europe',
      theme: 'Culture & Architecture',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Mai à Octobre',
      description: 'Architecture moderniste, marchés gourmands, parcs et bord de mer.'
    },
    {
      name: 'Tromsø',
      country: 'Norvège',
      continent: 'Europe',
      theme: 'Nature & Arctique',
      rating: '4.9',
      budget: '$$$$',
      bestSeason: 'Décembre à Mars',
      description: 'Fjords sauvages, îles escarpées et observation des aurores boréales.'
    },
    {
      name: 'Mexico',
      country: 'Mexique',
      continent: 'Amérique du Nord',
      theme: 'Culture & Gastronomie',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Novembre à Avril',
      description: 'Quartiers arborés, musées, marchés colorés et traditions culinaires.'
    },
    {
      name: 'Tunis',
      country: 'Tunisie',
      continent: 'Afrique',
      theme: 'Histoire & Méditerranée',
      rating: '4.7',
      budget: '$$',
      bestSeason: 'Mars à Juin / Septembre',
      description: 'Médina classée, ruines antiques à proximité et ambiance côtière.'
    },
    {
      name: 'New York',
      country: 'États-Unis',
      continent: 'Amérique du Nord',
      theme: 'Ville & Culture',
      rating: '4.8',
      budget: '$$$$',
      bestSeason: 'Avril à Juin / Septembre',
      description: 'Quartiers contrastés, parcs urbains, musées majeurs et scènes variées.'
    },
    {
      name: 'Patagonie (El Chaltén)',
      country: 'Argentine',
      continent: 'Amérique du Sud',
      theme: 'Nature & Randonnée',
      rating: '4.9',
      budget: '$$$',
      bestSeason: 'Novembre à Mars',
      description: 'Glaciers, pics granitiques et grands sentiers de randonnée austraux.'
    },
    {
      name: 'Prague',
      country: 'République tchèque',
      continent: 'Europe',
      theme: 'Histoire & Architecture',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Avril à Juin / Septembre',
      description: 'Ponts sur la Vltava, châteaux et ruelles médiévales préservées.'
    },
    {
      name: 'Taipei',
      country: 'Taïwan',
      continent: 'Asie',
      theme: 'Ville & Gastronomie',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Octobre à Avril',
      description: 'Marchés de nuit, temples, collines verdoyantes et sources chaudes.'
    },
    {
      name: 'Granada',
      country: 'Espagne',
      continent: 'Europe',
      theme: 'Histoire & Andalousie',
      rating: '4.9',
      budget: '$$',
      bestSeason: 'Avril à Juin / Septembre',
      description: 'Patrimoine mauresque, quartiers en pente et vue sur la Sierra Nevada.'
    },
    {
      name: 'Interlaken',
      country: 'Suisse',
      continent: 'Europe',
      theme: 'Nature & Alpes',
      rating: '4.8',
      budget: '$$$$',
      bestSeason: 'Juin à Septembre',
      description: 'Entre deux lacs alpins, entourée de hauts sommets et vallées.'
    },
    {
      name: 'Séville',
      country: 'Espagne',
      continent: 'Europe',
      theme: 'Culture & Soleil',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Mars à Mai / Octobre',
      description: 'Patios fleuris, places monumentales et traditions musicales.'
    },
    {
      name: 'Le Cap',
      country: 'Afrique du Sud',
      continent: 'Afrique',
      theme: 'Nature & Côte',
      rating: '4.9',
      budget: '$$',
      bestSeason: 'Novembre à Mars',
      description: 'Entre océan Atlantique et falaises rocheuses, paysages côtiers.'
    },
    {
      name: 'Buenos Aires',
      country: 'Argentine',
      continent: 'Amérique du Sud',
      theme: 'Culture & Musique',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Mars à Mai / Septembre',
      description: 'Larges avenues, quartiers historiques, librairies et soirées musicales.'
    },
    {
      name: 'Copenhague',
      country: 'Danemark',
      continent: 'Europe',
      theme: 'Ville & Design',
      rating: '4.8',
      budget: '$$$$',
      bestSeason: 'Mai à Août',
      description: 'Canaux colorés, pistes cyclables, design nordique et rives paisibles.'
    },
    {
      name: 'Pétra',
      country: 'Jordanie',
      continent: 'Asie',
      theme: 'Histoire & Désert',
      rating: '4.9',
      budget: '$$$',
      bestSeason: 'Mars à Mai / Octobre',
      description: 'Cité antique taillée dans la roche rose au cœur d’un canyon.'
    },
    {
      name: 'Halifax',
      country: 'Canada',
      continent: 'Amérique du Nord',
      theme: 'Ville & Côte',
      rating: '4.7',
      budget: '$$',
      bestSeason: 'Juin à Septembre',
      description: 'Port atlantique avec promenade maritime, histoire et littoral.'
    },
    {
      name: 'Édimbourg',
      country: 'Écosse',
      continent: 'Europe',
      theme: 'Histoire & Collines',
      rating: '4.8',
      budget: '$$$',
      bestSeason: 'Mai à Septembre',
      description: 'Ruelles escarpées, monuments anciens et collines dominant la ville.'
    },
    {
      name: 'Hanoï',
      country: 'Vietnam',
      continent: 'Asie',
      theme: 'Culture & Tradition',
      rating: '4.8',
      budget: '$',
      bestSeason: 'Octobre à Décembre / Printemps',
      description: 'Vieux quartiers, lacs paisibles, cuisine de rue et cafés locaux.'
    },
    {
      name: 'San Francisco',
      country: 'États-Unis',
      continent: 'Amérique du Nord',
      theme: 'Ville & Baie',
      rating: '4.8',
      budget: '$$$',
      bestSeason: 'Septembre à Novembre',
      description: 'Quartiers en pente face à la baie, maisons anciennes et ponts.'
    },
    {
      name: 'Dolomites (Ortisei)',
      country: 'Italie',
      continent: 'Europe',
      theme: 'Nature & Montagne',
      rating: '4.9',
      budget: '$$$',
      bestSeason: 'Juin à Septembre',
      description: 'Parois calcaires spectaculaires, alpages verts et sentiers d’altitude.'
    },
    {
      name: 'Fès',
      country: 'Maroc',
      continent: 'Afrique',
      theme: 'Histoire & Artisanat',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Mars à Mai / Octobre',
      description: 'Médina historique labyrinthique, monuments anciens et métiers d’art.'
    },
    {
      name: 'Hoi An',
      country: 'Vietnam',
      continent: 'Asie',
      theme: 'Culture & Patrimoine',
      rating: '4.8',
      budget: '$',
      bestSeason: 'Février à Mai',
      description: 'Ruelles piétonnes, maisons anciennes et lanternes le long de la rivière.'
    },
    {
      name: 'Dublin',
      country: 'Irlande',
      continent: 'Europe',
      theme: 'Culture & Littérature',
      rating: '4.7',
      budget: '$$$',
      bestSeason: 'Mai à Septembre',
      description: 'Tradition littéraire, parcs urbains, ambiance conviviale et côte.'
    },
    {
      name: 'Carthagène',
      country: 'Colombie',
      continent: 'Amérique du Sud',
      theme: 'Histoire & Côte',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Décembre à Mars',
      description: 'Ville fortifiée sur la côte caraïbe aux façades colorées et remparts.'
    },
    {
      name: 'Zermatt',
      country: 'Suisse',
      continent: 'Europe',
      theme: 'Nature & Haute Montagne',
      rating: '4.9',
      budget: '$$$$',
      bestSeason: 'Juin à Septembre',
      description: 'Village alpin sans voiture entouré de sommets et sentiers d’altitude.'
    },
    {
      name: 'Budapest',
      country: 'Hongrie',
      continent: 'Europe',
      theme: 'Culture & Thermes',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Avril à Juin / Septembre',
      description: 'Rives du Danube, architecture monumentale et bains thermaux.'
    },
    {
      name: 'Chiang Mai',
      country: 'Thaïlande',
      continent: 'Asie',
      theme: 'Culture & Collines',
      rating: '4.8',
      budget: '$',
      bestSeason: 'Novembre à Février',
      description: 'Temples historiques, collines boisées, marchés et cuisine du nord.'
    },
    {
      name: 'Melbourne',
      country: 'Australie',
      continent: 'Océanie',
      theme: 'Ville & Art',
      rating: '4.8',
      budget: '$$$',
      bestSeason: 'Mars à Mai / Septembre à Novembre',
      description: 'Street art, ruelles cachées, culture café et escapades côtières.'
    },
    {
      name: 'Matera',
      country: 'Italie',
      continent: 'Europe',
      theme: 'Histoire & Roche',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Avril à Juin / Septembre',
      description: 'Habitations troglodytiques creusées dans la roche et panoramas.'
    },
    {
      name: 'Sedona',
      country: 'États-Unis',
      continent: 'Amérique du Nord',
      theme: 'Nature & Désert',
      rating: '4.8',
      budget: '$$$',
      bestSeason: 'Mars à Mai / Septembre à Novembre',
      description: 'Formations rocheuses rouges et sentiers de plein air.'
    },
    {
      name: 'Dakar',
      country: 'Sénégal',
      continent: 'Afrique',
      theme: 'Culture & Océan',
      rating: '4.7',
      budget: '$$',
      bestSeason: 'Novembre à Avril',
      description: 'Marchés colorés, musique, côtes atlantiques et îles proches.'
    },
    {
      name: 'Porto',
      country: 'Portugal',
      continent: 'Europe',
      theme: 'Ville & Fleuve',
      rating: '4.8',
      budget: '$$',
      bestSeason: 'Mai à Septembre',
      description: 'Quartiers au bord du Douro, façades carrelées et ponts historiques.'
    },
    {
      name: 'Jasper',
      country: 'Canada',
      continent: 'Amérique du Nord',
      theme: 'Nature & Canyons',
      rating: '4.9',
      budget: '$$$',
      bestSeason: 'Juin à Septembre',
      description: 'Vallées sauvages, canyons, lacs et ciel dégagé dans les Rocheuses.'
    },
    {
      name: 'Dubrovnik',
      country: 'Croatie',
      continent: 'Europe',
      theme: 'Histoire & Adriatique',
      rating: '4.8',
      budget: '$$$',
      bestSeason: 'Mai à Juin / Septembre',
      description: 'Cité fortifiée entourée de remparts de pierre face à l’Adriatique.'
    },
    {
      name: 'Montevideo',
      country: 'Uruguay',
      continent: 'Amérique du Sud',
      theme: 'Ville & Rambla',
      rating: '4.7',
      budget: '$$',
      bestSeason: 'Novembre à Mars',
      description: 'Promenade côtière le long du Río de la Plata et ambiance posée.'
    },
    {
      name: 'Salzbourg',
      country: 'Autriche',
      continent: 'Europe',
      theme: 'Culture & Baroque',
      rating: '4.8',
      budget: '$$$',
      bestSeason: 'Mai à Septembre',
      description: 'Architecture baroque, forteresse, jardins et collines alpines.'
    },
    {
      name: 'Luang Prabang',
      country: 'Laos',
      continent: 'Asie',
      theme: 'Culture & Rivière',
      rating: '4.8',
      budget: '$',
      bestSeason: 'Novembre à Février',
      description: 'Confluent du Mékong, temples paisibles et cascades des environs.'
    },
    {
      name: 'Chamonix',
      country: 'France',
      continent: 'Europe',
      theme: 'Nature & Alpes',
      rating: '4.9',
      budget: '$$$',
      bestSeason: 'Juin à Septembre',
      description: 'Vallée alpine au pied du mont Blanc, glaciers et sentiers d’altitude.'
    },
    {
      name: 'Alger',
      country: 'Algérie',
      continent: 'Afrique',
      theme: 'Histoire & Méditerranée',
      rating: '4.8',
      budget: '$',
      bestSeason: 'Avril à Juin / Septembre à Novembre',
      description: 'Casbah historique, monuments surplombant la baie et front de mer.'
    }
  ]

  results: SearchDestination[] = []

  constructor(public saved: FavoritesService) {}
  limit = 10
  get shownResults(): SearchDestination[] { return this.results.slice(0, this.limit) }
  more(): void { this.limit += 10 }
  private normalize(value: string): string { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() }

  ngOnInit(): void {
    this.results = [...this.allDestinations]
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }

  onTextChange(args: any): void {
    const textField = args && args.object ? (args.object as TextField) : null
    this.searchQuery = textField && typeof textField.text === 'string' ? textField.text : ''
    this.filterResults()
  }

  onQuickTag(tag: string): void {
    this.searchQuery = this.searchQuery.toLowerCase() === tag.toLowerCase() ? '' : tag
    this.filterResults()
  }

  onClearSearch(): void {
    this.searchQuery = ''
    this.limit = 10
    this.results = [...this.allDestinations]
  }

  private filterResults(): void {
    this.limit = 10
    const q = this.normalize(this.searchQuery.trim())
    if (!q) {
      this.results = [...this.allDestinations]
      return
    }

    this.results = this.allDestinations.filter(
      (d) =>
        this.normalize(d.name).includes(q) ||
        this.normalize(d.country).includes(q) ||
        this.normalize(d.continent).includes(q) ||
        this.normalize(d.theme).includes(q) ||
        this.normalize(d.description).includes(q)
    )
  }
}