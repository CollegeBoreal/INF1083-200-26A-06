export interface Pays {
  code: string
  nom: string
  drapeau: string
  monument: string
}

const BRUT: [string, string][] = [
  ['AF', 'Afghanistan'], ['ZA', 'Afrique du Sud'], ['AL', 'Albanie'], ['DZ', 'Algérie'],
  ['DE', 'Allemagne'], ['AD', 'Andorre'], ['AO', 'Angola'], ['AG', 'Antigua-et-Barbuda'],
  ['SA', 'Arabie saoudite'], ['AR', 'Argentine'], ['AM', 'Arménie'], ['AU', 'Australie'],
  ['AT', 'Autriche'], ['AZ', 'Azerbaïdjan'], ['BS', 'Bahamas'], ['BH', 'Bahreïn'],
  ['BD', 'Bangladesh'], ['BB', 'Barbade'], ['BE', 'Belgique'], ['BZ', 'Belize'],
  ['BJ', 'Bénin'], ['BT', 'Bhoutan'], ['BY', 'Biélorussie'], ['MM', 'Birmanie'],
  ['BO', 'Bolivie'], ['BA', 'Bosnie-Herzégovine'], ['BW', 'Botswana'], ['BR', 'Brésil'],
  ['BN', 'Brunéi'], ['BG', 'Bulgarie'], ['BF', 'Burkina Faso'], ['BI', 'Burundi'],
  ['KH', 'Cambodge'], ['CM', 'Cameroun'], ['CA', 'Canada'], ['CV', 'Cap-Vert'],
  ['CL', 'Chili'], ['CN', 'Chine'], ['CY', 'Chypre'], ['CO', 'Colombie'],
  ['KM', 'Comores'], ['CG', 'Congo'], ['CD', 'RD Congo'], ['KP', 'Corée du Nord'],
  ['KR', 'Corée du Sud'], ['CR', 'Costa Rica'], ['CI', 'Côte d’Ivoire'], ['HR', 'Croatie'],
  ['CU', 'Cuba'], ['DK', 'Danemark'], ['DJ', 'Djibouti'], ['DM', 'Dominique'],
  ['EG', 'Égypte'], ['AE', 'Émirats arabes unis'], ['EC', 'Équateur'], ['ER', 'Érythrée'],
  ['ES', 'Espagne'], ['EE', 'Estonie'], ['SZ', 'Eswatini'], ['US', 'États-Unis'],
  ['ET', 'Éthiopie'], ['FJ', 'Fidji'], ['FI', 'Finlande'], ['FR', 'France'],
  ['GA', 'Gabon'], ['GM', 'Gambie'], ['GE', 'Géorgie'], ['GH', 'Ghana'],
  ['GR', 'Grèce'], ['GD', 'Grenade'], ['GT', 'Guatemala'], ['GN', 'Guinée'],
  ['GW', 'Guinée-Bissau'], ['GQ', 'Guinée équatoriale'], ['GY', 'Guyana'], ['HT', 'Haïti'],
  ['HN', 'Honduras'], ['HU', 'Hongrie'], ['IN', 'Inde'], ['ID', 'Indonésie'],
  ['IQ', 'Irak'], ['IR', 'Iran'], ['IE', 'Irlande'], ['IS', 'Islande'],
  ['IL', 'Israël'], ['IT', 'Italie'], ['JM', 'Jamaïque'], ['JP', 'Japon'],
  ['JO', 'Jordanie'], ['KZ', 'Kazakhstan'], ['KE', 'Kenya'], ['KG', 'Kirghizistan'],
  ['KI', 'Kiribati'], ['KW', 'Koweït'], ['LA', 'Laos'], ['LS', 'Lesotho'],
  ['LV', 'Lettonie'], ['LB', 'Liban'], ['LR', 'Libéria'], ['LY', 'Libye'],
  ['LI', 'Liechtenstein'], ['LT', 'Lituanie'], ['LU', 'Luxembourg'], ['MK', 'Macédoine du Nord'],
  ['MG', 'Madagascar'], ['MY', 'Malaisie'], ['MW', 'Malawi'], ['MV', 'Maldives'],
  ['ML', 'Mali'], ['MT', 'Malte'], ['MA', 'Maroc'], ['MH', 'Îles Marshall'],
  ['MU', 'Maurice'], ['MR', 'Mauritanie'], ['MX', 'Mexique'], ['FM', 'Micronésie'],
  ['MD', 'Moldavie'], ['MC', 'Monaco'], ['MN', 'Mongolie'], ['ME', 'Monténégro'],
  ['MZ', 'Mozambique'], ['NA', 'Namibie'], ['NR', 'Nauru'], ['NP', 'Népal'],
  ['NI', 'Nicaragua'], ['NE', 'Niger'], ['NG', 'Nigéria'], ['NO', 'Norvège'],
  ['NZ', 'Nouvelle-Zélande'], ['OM', 'Oman'], ['UG', 'Ouganda'], ['UZ', 'Ouzbékistan'],
  ['PK', 'Pakistan'], ['PW', 'Palaos'], ['PS', 'Palestine'], ['PA', 'Panama'],
  ['PG', 'Papouasie-Nouvelle-Guinée'], ['PY', 'Paraguay'], ['NL', 'Pays-Bas'], ['PE', 'Pérou'],
  ['PH', 'Philippines'], ['PL', 'Pologne'], ['PT', 'Portugal'], ['QA', 'Qatar'],
  ['CF', 'République centrafricaine'], ['DO', 'République dominicaine'], ['CZ', 'Tchéquie'],
  ['RO', 'Roumanie'], ['GB', 'Royaume-Uni'], ['RU', 'Russie'], ['RW', 'Rwanda'],
  ['KN', 'Saint-Christophe-et-Niévès'], ['SM', 'Saint-Marin'], ['VC', 'Saint-Vincent-et-les-Grenadines'],
  ['LC', 'Sainte-Lucie'], ['SB', 'Îles Salomon'], ['SV', 'Salvador'], ['WS', 'Samoa'],
  ['ST', 'Sao Tomé-et-Principe'], ['SN', 'Sénégal'], ['RS', 'Serbie'], ['SC', 'Seychelles'],
  ['SL', 'Sierra Leone'], ['SG', 'Singapour'], ['SK', 'Slovaquie'], ['SI', 'Slovénie'],
  ['SO', 'Somalie'], ['SD', 'Soudan'], ['SS', 'Soudan du Sud'], ['LK', 'Sri Lanka'],
  ['SE', 'Suède'], ['CH', 'Suisse'], ['SR', 'Suriname'], ['SY', 'Syrie'],
  ['TJ', 'Tadjikistan'], ['TZ', 'Tanzanie'], ['TD', 'Tchad'], ['TH', 'Thaïlande'],
  ['TL', 'Timor oriental'], ['TG', 'Togo'], ['TO', 'Tonga'], ['TT', 'Trinité-et-Tobago'],
  ['TN', 'Tunisie'], ['TM', 'Turkménistan'], ['TR', 'Turquie'], ['TV', 'Tuvalu'],
  ['UA', 'Ukraine'], ['UY', 'Uruguay'], ['VU', 'Vanuatu'], ['VA', 'Vatican'],
  ['VE', 'Venezuela'], ['VN', 'Viêt Nam'], ['YE', 'Yémen'], ['ZM', 'Zambie'],
  ['ZW', 'Zimbabwe'],
]

const MONUMENTS: { [code: string]: string } = {
  FR: '🗼 Tour Eiffel',
  US: '🗽 Statue de la Liberté',
  CA: '🍁 Tour CN',
  GB: '🎡 London Eye',
  IT: '🏛️ Colisée',
  ES: '⛪ Sagrada Família',
  DE: '🏰 Château de Neuschwanstein',
  JP: '🗻 Mont Fuji',
  CN: '🧱 Grande Muraille',
  IN: '🕌 Taj Mahal',
  EG: '🔺 Pyramides de Gizeh',
  BR: '✝️ Christ Rédempteur',
  MX: '🛕 Chichén Itzá',
  AU: '🎭 Opéra de Sydney',
  RU: '🏰 Kremlin',
  TR: '🕌 Sainte-Sophie',
  GR: '🏛️ Acropole',
  SA: '🕋 La Mecque',
  AE: '🏙️ Burj Khalifa',
  MA: '🕌 Mosquée Hassan II',
  DZ: '🕌 Grande Mosquée d’Alger',
  TN: '🏛️ Site de Carthage',
  SN: '🌍 Monument de la Renaissance africaine',
  GN: '🌄 Fouta-Djalon',
  CI: '⛪ Basilique de Yamoussoukro',
  ML: '🕌 Grande Mosquée de Djenné',
  CM: '⛰️ Mont Cameroun',
  GH: '🏰 Château de Cape Coast',
  ZA: '⛰️ Montagne de la Table',
  KE: '🦁 Masai Mara',
  TZ: '🏔️ Kilimandjaro',
  PE: '🏔️ Machu Picchu',
  CL: '🗿 Moai de l’île de Pâques',
  CH: '🏔️ Cervin',
  AT: '🏰 Château de Schönbrunn',
  NL: '🌷 Champs de tulipes',
  BE: '⚛️ Atomium',
  PT: '🚋 Tramway de Lisbonne',
  TH: '🛕 Wat Arun',
  VN: '🏞️ Baie d’Ha Long',
  KH: '🛕 Angkor Wat',
  ID: '🛕 Borobudur',
  SG: '🦁 Merlion',
  KR: '🏯 Palais Gyeongbokgung',
  JO: '🏜️ Pétra',
  MY: '🏙️ Tours Petronas',
}

function drapeauDe(code: string): string {
  return String.fromCharCode(
    0xd83c, 0xdde6 + code.charCodeAt(0) - 65,
    0xd83c, 0xdde6 + code.charCodeAt(1) - 65
  )
}

function cle(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export const PAYS: Pays[] = BRUT.map(([code, nom]) => ({
  code,
  nom,
  drapeau: drapeauDe(code),
  monument: MONUMENTS[code] || '',
})).sort((a, b) => (cle(a.nom) < cle(b.nom) ? -1 : cle(a.nom) > cle(b.nom) ? 1 : 0))