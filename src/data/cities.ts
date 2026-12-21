export type City = {
  id: string
  name: string
  country: string
  zone: string
  lat: number
  lon: number
  /** Libellé de l'afficheur quand le nom dépasse 13 caractères. */
  board?: string
  /** Autres noms acceptés par la recherche. */
  alias?: string
}

type Row = [name: string, country: string, zone: string, lat: number, lon: number, extra?: { board?: string; alias?: string }]

const ROWS: Row[] = [
  ['Abidjan', "Côte d'Ivoire", 'Africa/Abidjan', 5.35, -4.02],
  ['Abou Dabi', 'Émirats arabes unis', 'Asia/Dubai', 24.45, 54.38, { alias: 'abu dhabi uae' }],
  ['Abuja', 'Nigeria', 'Africa/Lagos', 9.07, 7.4],
  ['Accra', 'Ghana', 'Africa/Accra', 5.6, -0.19],
  ['Addis-Abeba', 'Éthiopie', 'Africa/Addis_Ababa', 9.03, 38.74, { alias: 'addis ababa' }],
  ['Alger', 'Algérie', 'Africa/Algiers', 36.75, 3.06, { alias: 'algiers' }],
  ['Amman', 'Jordanie', 'Asia/Amman', 31.95, 35.93],
  ['Amsterdam', 'Pays-Bas', 'Europe/Amsterdam', 52.37, 4.9],
  ['Ankara', 'Turquie', 'Europe/Istanbul', 39.93, 32.86],
  ['Antananarivo', 'Madagascar', 'Indian/Antananarivo', -18.88, 47.51],
  ['Athènes', 'Grèce', 'Europe/Athens', 37.98, 23.73, { alias: 'athens' }],
  ['Auckland', 'Nouvelle-Zélande', 'Pacific/Auckland', -36.85, 174.76],
  ['Bagdad', 'Irak', 'Asia/Baghdad', 33.31, 44.37, { alias: 'baghdad' }],
  ['Bakou', 'Azerbaïdjan', 'Asia/Baku', 40.41, 49.87, { alias: 'baku' }],
  ['Bamako', 'Mali', 'Africa/Bamako', 12.64, -8],
  ['Bangkok', 'Thaïlande', 'Asia/Bangkok', 13.76, 100.5],
  ['Banjul', 'Gambie', 'Africa/Banjul', 13.45, -16.58],
  ['Barcelone', 'Espagne', 'Europe/Madrid', 41.39, 2.17, { alias: 'barcelona' }],
  ['Belgrade', 'Serbie', 'Europe/Belgrade', 44.79, 20.45],
  ['Berlin', 'Allemagne', 'Europe/Berlin', 52.52, 13.4],
  ['Berne', 'Suisse', 'Europe/Zurich', 46.95, 7.45, { alias: 'bern' }],
  ['Beyrouth', 'Liban', 'Asia/Beirut', 33.89, 35.5, { alias: 'beirut' }],
  ['Bissau', 'Guinée-Bissau', 'Africa/Bissau', 11.86, -15.6],
  ['Bogota', 'Colombie', 'America/Bogota', 4.71, -74.07],
  ['Brasilia', 'Brésil', 'America/Sao_Paulo', -15.79, -47.88],
  ['Brazzaville', 'Congo', 'Africa/Brazzaville', -4.26, 15.24],
  ['Bruxelles', 'Belgique', 'Europe/Brussels', 50.85, 4.35, { alias: 'brussels' }],
  ['Bucarest', 'Roumanie', 'Europe/Bucharest', 44.43, 26.1, { alias: 'bucharest' }],
  ['Budapest', 'Hongrie', 'Europe/Budapest', 47.5, 19.04],
  ['Buenos Aires', 'Argentine', 'America/Argentina/Buenos_Aires', -34.6, -58.38],
  ['Canberra', 'Australie', 'Australia/Sydney', -35.28, 149.13],
  ['Caracas', 'Venezuela', 'America/Caracas', 10.48, -66.9],
  ['Casablanca', 'Maroc', 'Africa/Casablanca', 33.57, -7.59],
  ['Chicago', 'États-Unis', 'America/Chicago', 41.88, -87.63, { alias: 'usa' }],
  ['Conakry', 'Guinée', 'Africa/Conakry', 9.64, -13.58],
  ['Copenhague', 'Danemark', 'Europe/Copenhagen', 55.68, 12.57, { alias: 'copenhagen' }],
  ['Cotonou', 'Bénin', 'Africa/Porto-Novo', 6.37, 2.39],
  ['Dakar', 'Sénégal', 'Africa/Dakar', 14.72, -17.47],
  ['Dar es Salam', 'Tanzanie', 'Africa/Dar_es_Salaam', -6.79, 39.21, { alias: 'dar es salaam' }],
  ['Delhi', 'Inde', 'Asia/Kolkata', 28.61, 77.21, { alias: 'new delhi india' }],
  ['Dhaka', 'Bangladesh', 'Asia/Dhaka', 23.81, 90.41],
  ['Djibouti', 'Djibouti', 'Africa/Djibouti', 11.59, 43.15],
  ['Doha', 'Qatar', 'Asia/Qatar', 25.29, 51.53],
  ['Douala', 'Cameroun', 'Africa/Douala', 4.05, 9.7],
  ['Dubaï', 'Émirats arabes unis', 'Asia/Dubai', 25.2, 55.27, { alias: 'uae' }],
  ['Dublin', 'Irlande', 'Europe/Dublin', 53.35, -6.26],
  ['Edmonton', 'Canada', 'America/Edmonton', 53.55, -113.49],
  ['Freetown', 'Sierra Leone', 'Africa/Freetown', 8.47, -13.23],
  ['Gaborone', 'Botswana', 'Africa/Gaborone', -24.63, 25.92],
  ['Genève', 'Suisse', 'Europe/Zurich', 46.2, 6.14, { alias: 'geneva' }],
  ['Hanoï', 'Vietnam', 'Asia/Ho_Chi_Minh', 21.03, 105.85],
  ['Harare', 'Zimbabwe', 'Africa/Harare', -17.83, 31.05],
  ['Helsinki', 'Finlande', 'Europe/Helsinki', 60.17, 24.94],
  ['Hong Kong', 'Chine', 'Asia/Hong_Kong', 22.32, 114.17],
  ['Honolulu', 'États-Unis', 'Pacific/Honolulu', 21.31, -157.86, { alias: 'usa hawaii' }],
  ['Islamabad', 'Pakistan', 'Asia/Karachi', 33.68, 73.05],
  ['Istanbul', 'Turquie', 'Europe/Istanbul', 41.01, 28.98],
  ['Jakarta', 'Indonésie', 'Asia/Jakarta', -6.21, 106.85],
  ['Jérusalem', 'Proche-Orient', 'Asia/Jerusalem', 31.77, 35.21],
  ['Johannesburg', 'Afrique du Sud', 'Africa/Johannesburg', -26.2, 28.05],
  ['Kaboul', 'Afghanistan', 'Asia/Kabul', 34.56, 69.21, { alias: 'kabul' }],
  ['Kampala', 'Ouganda', 'Africa/Kampala', 0.35, 32.58],
  ['Karachi', 'Pakistan', 'Asia/Karachi', 24.86, 67],
  ['Katmandou', 'Népal', 'Asia/Kathmandu', 27.72, 85.32, { alias: 'kathmandu' }],
  ['Khartoum', 'Soudan', 'Africa/Khartoum', 15.5, 32.56],
  ['Kiev', 'Ukraine', 'Europe/Kyiv', 50.45, 30.52, { alias: 'kyiv' }],
  ['Kigali', 'Rwanda', 'Africa/Kigali', -1.94, 30.06],
  ['Kinshasa', 'RD Congo', 'Africa/Kinshasa', -4.44, 15.27],
  ['Koweït', 'Koweït', 'Asia/Kuwait', 29.38, 47.99, { alias: 'kuwait' }],
  ['Kuala Lumpur', 'Malaisie', 'Asia/Kuala_Lumpur', 3.14, 101.69],
  ['La Havane', 'Cuba', 'America/Havana', 23.11, -82.37, { alias: 'havana' }],
  ['La Mecque', 'Arabie saoudite', 'Asia/Riyadh', 21.39, 39.86, { alias: 'mecca makkah' }],
  ['La Paz', 'Bolivie', 'America/La_Paz', -16.49, -68.12],
  ['Lagos', 'Nigeria', 'Africa/Lagos', 6.52, 3.38],
  ['Las Vegas', 'États-Unis', 'America/Los_Angeles', 36.17, -115.14, { alias: 'usa' }],
  ['Le Caire', 'Égypte', 'Africa/Cairo', 30.04, 31.24, { alias: 'cairo' }],
  ['Le Cap', 'Afrique du Sud', 'Africa/Johannesburg', -33.92, 18.42, { alias: 'cape town' }],
  ['Libreville', 'Gabon', 'Africa/Libreville', 0.42, 9.47],
  ['Lima', 'Pérou', 'America/Lima', -12.05, -77.04],
  ['Lisbonne', 'Portugal', 'Europe/Lisbon', 38.72, -9.14, { alias: 'lisbon' }],
  ['Lomé', 'Togo', 'Africa/Lome', 6.13, 1.22],
  ['Londres', 'Royaume-Uni', 'Europe/London', 51.51, -0.13, { alias: 'london uk' }],
  ['Los Angeles', 'États-Unis', 'America/Los_Angeles', 34.05, -118.24, { alias: 'usa la' }],
  ['Luanda', 'Angola', 'Africa/Luanda', -8.84, 13.29],
  ['Lusaka', 'Zambie', 'Africa/Lusaka', -15.39, 28.32],
  ['Luxembourg', 'Luxembourg', 'Europe/Luxembourg', 49.61, 6.13],
  ['Lyon', 'France', 'Europe/Paris', 45.76, 4.84],
  ['Madrid', 'Espagne', 'Europe/Madrid', 40.42, -3.7],
  ['Manille', 'Philippines', 'Asia/Manila', 14.6, 120.98, { alias: 'manila' }],
  ['Maputo', 'Mozambique', 'Africa/Maputo', -25.97, 32.57],
  ['Marrakech', 'Maroc', 'Africa/Casablanca', 31.63, -7.98],
  ['Marseille', 'France', 'Europe/Paris', 43.3, 5.37],
  ['Mascate', 'Oman', 'Asia/Muscat', 23.59, 58.41, { alias: 'muscat' }],
  ['Melbourne', 'Australie', 'Australia/Melbourne', -37.81, 144.96],
  ['Mexico', 'Mexique', 'America/Mexico_City', 19.43, -99.13],
  ['Miami', 'États-Unis', 'America/New_York', 25.76, -80.19, { alias: 'usa' }],
  ['Milan', 'Italie', 'Europe/Rome', 45.46, 9.19],
  ['Mogadiscio', 'Somalie', 'Africa/Mogadishu', 2.05, 45.32, { alias: 'mogadishu' }],
  ['Monrovia', 'Liberia', 'Africa/Monrovia', 6.3, -10.8],
  ['Montevideo', 'Uruguay', 'America/Montevideo', -34.9, -56.16],
  ['Montréal', 'Canada', 'America/Toronto', 45.5, -73.57],
  ['Moscou', 'Russie', 'Europe/Moscow', 55.76, 37.62, { alias: 'moscow' }],
  ['Mumbai', 'Inde', 'Asia/Kolkata', 19.08, 72.88, { alias: 'bombay india' }],
  ['N’Djamena', 'Tchad', 'Africa/Ndjamena', 12.13, 15.06, { alias: 'ndjamena' }],
  ['Nairobi', 'Kenya', 'Africa/Nairobi', -1.29, 36.82],
  ['New York', 'États-Unis', 'America/New_York', 40.71, -74.01, { alias: 'usa nyc' }],
  ['Niamey', 'Niger', 'Africa/Niamey', 13.51, 2.11],
  ['Nouakchott', 'Mauritanie', 'Africa/Nouakchott', 18.08, -15.98],
  ['Oslo', 'Norvège', 'Europe/Oslo', 59.91, 10.75],
  ['Ottawa', 'Canada', 'America/Toronto', 45.42, -75.7],
  ['Ouagadougou', 'Burkina Faso', 'Africa/Ouagadougou', 12.37, -1.52],
  ['Paris', 'France', 'Europe/Paris', 48.86, 2.35],
  ['Pékin', 'Chine', 'Asia/Shanghai', 39.9, 116.41, { alias: 'beijing china' }],
  ['Port-au-Prince', 'Haïti', 'America/Port-au-Prince', 18.59, -72.31, { board: 'PORT AU PRCE' }],
  ['Port-Louis', 'Maurice', 'Indian/Mauritius', -20.16, 57.5],
  ['Prague', 'Tchéquie', 'Europe/Prague', 50.08, 14.44],
  ['Praia', 'Cap-Vert', 'Atlantic/Cape_Verde', 14.93, -23.51, { alias: 'cabo verde' }],
  ['Pretoria', 'Afrique du Sud', 'Africa/Johannesburg', -25.75, 28.19],
  ['Quito', 'Équateur', 'America/Guayaquil', -0.18, -78.47],
  ['Rabat', 'Maroc', 'Africa/Casablanca', 34.02, -6.84],
  ['Reykjavik', 'Islande', 'Atlantic/Reykjavik', 64.15, -21.94],
  ['Rio de Janeiro', 'Brésil', 'America/Sao_Paulo', -22.91, -43.17, { board: 'RIO' }],
  ['Riyad', 'Arabie saoudite', 'Asia/Riyadh', 24.71, 46.68, { alias: 'riyadh' }],
  ['Rome', 'Italie', 'Europe/Rome', 41.9, 12.5],
  ['Saint-Domingue', 'Rép. dominicaine', 'America/Santo_Domingo', 18.49, -69.93, { board: 'ST DOMINGUE', alias: 'santo domingo' }],
  ['Saint-Louis', 'Sénégal', 'Africa/Dakar', 16.03, -16.49],
  ['San Francisco', 'États-Unis', 'America/Los_Angeles', 37.77, -122.42, { alias: 'usa sf' }],
  ['San Salvador', 'Salvador', 'America/El_Salvador', 13.69, -89.22],
  ['Santiago', 'Chili', 'America/Santiago', -33.45, -70.67],
  ['São Paulo', 'Brésil', 'America/Sao_Paulo', -23.55, -46.63],
  ['Seattle', 'États-Unis', 'America/Los_Angeles', 47.61, -122.33, { alias: 'usa' }],
  ['Séoul', 'Corée du Sud', 'Asia/Seoul', 37.57, 126.98],
  ['Shanghai', 'Chine', 'Asia/Shanghai', 31.23, 121.47],
  ['Singapour', 'Singapour', 'Asia/Singapore', 1.35, 103.82, { alias: 'singapore' }],
  ['Sofia', 'Bulgarie', 'Europe/Sofia', 42.7, 23.32],
  ['Stockholm', 'Suède', 'Europe/Stockholm', 59.33, 18.07],
  ['Sydney', 'Australie', 'Australia/Sydney', -33.87, 151.21],
  ['Tachkent', 'Ouzbékistan', 'Asia/Tashkent', 41.3, 69.24, { alias: 'tashkent' }],
  ['Taipei', 'Taïwan', 'Asia/Taipei', 25.03, 121.57],
  ['Téhéran', 'Iran', 'Asia/Tehran', 35.69, 51.39, { alias: 'tehran' }],
  ['Tokyo', 'Japon', 'Asia/Tokyo', 35.68, 139.69],
  ['Toronto', 'Canada', 'America/Toronto', 43.65, -79.38],
  ['Tripoli', 'Libye', 'Africa/Tripoli', 32.89, 13.19],
  ['Tunis', 'Tunisie', 'Africa/Tunis', 36.81, 10.18],
  ['Vancouver', 'Canada', 'America/Vancouver', 49.28, -123.12],
  ['Varsovie', 'Pologne', 'Europe/Warsaw', 52.23, 21.01, { alias: 'warsaw' }],
  ['Vienne', 'Autriche', 'Europe/Vienna', 48.21, 16.37, { alias: 'vienna' }],
  ['Washington', 'États-Unis', 'America/New_York', 38.91, -77.04, { alias: 'usa dc' }],
  ['Windhoek', 'Namibie', 'Africa/Windhoek', -22.56, 17.08],
  ['Yaoundé', 'Cameroun', 'Africa/Douala', 3.85, 11.5],
  ['Ziguinchor', 'Sénégal', 'Africa/Dakar', 12.56, -16.27],
  ['Zurich', 'Suisse', 'Europe/Zurich', 47.38, 8.54],
]

export const normalize = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

const search = new Map<string, string>()

export const CITIES: City[] = ROWS.map(([name, country, zone, lat, lon, extra]) => {
  const id = normalize(name).replace(/ /g, '-')
  search.set(id, ` ${normalize(`${name} ${country} ${extra?.alias ?? ''}`)}`)
  return { id, name, country, zone, lat, lon, ...extra }
})

const byId = new Map(CITIES.map((c) => [c.id, c]))
export const cityById = (id: string) => byId.get(id)

export const DEFAULT_CITY_IDS = ['dakar', 'paris', 'new-york', 'pekin', 'dubai']

/** Texte affiché sur la trame : majuscules sans accent, seuls caractères de la police 5×7. */
export const boardName = (city: City) => (city.board ?? normalize(city.name)).toUpperCase()

/** Les villes dont le nom commence par la saisie d'abord, puis pays, autres noms et mots intérieurs. */
export function searchCities(query: string): City[] {
  const q = normalize(query)
  if (!q) return CITIES
  const starts = CITIES.filter((c) => normalize(c.name).startsWith(q))
  const others = CITIES.filter((c) => !starts.includes(c) && search.get(c.id)!.includes(` ${q}`))
  return [...starts, ...others]
}
