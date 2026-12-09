// Modèle de données : un pays trouvé par l'API
export class Country {
    id: number;
    name: string;
    capital: string;
    region?: string;
    population?: number;
    flag?: string;
}
