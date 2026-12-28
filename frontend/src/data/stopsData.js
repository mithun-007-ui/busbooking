export const STITCH_CITY_STOPS = [
  'Coimbatore — Gandhipuram Terminal',
  'Coimbatore — Hopes College',
  'Coimbatore — Ukkadam Bus Stand',
  'Chennai — Koyambedu Omni Bus Stand',
  'Chennai — Guindy Kathipara',
  'Chennai — Tambaram Bypass',
  'Bangalore — Majestic Kempegowda',
  'Bangalore — Electronic City',
  'Bangalore — Silk Board',
  'Hyderabad — Miyapur Cross Roads',
  'Hyderabad — MGBS Imlibun',
  'Hyderabad — Gachibowli',
  'Madurai — Mattuthavani IBT',
  'Madurai — Periyar Bus Stand',
  'Salem — New Bus Stand',
  'Salem — Kondalampatti Bypass',
  'Tiruppur — New Bus Stand',
  'Tiruppur — Avinashi Bypass',
  'Tiruchirappalli — Central Bus Stand',
  'Tiruchirappalli — Chathiram Bus Stand',
  'Tirunelveli — New Bus Stand',
  'Tirunelveli — Vannarpettai',
  'Mysore — KSRTC Suburban Stand',
  'Mysore — Columbia Asia Junction',
  'Mangalore — Lalbagh KSRTC',
  'Mangalore — Pumpwell Circle',
  'Kochi — Vyttila Hub',
  'Kochi — Edappally',
  'Kozhikode — Mavoor Road Stand',
  'Kozhikode — Thondayad Bypass',
  'Trivandrum — Thampanoor Central',
  'Trivandrum — Kazhakootam',
  'Vijayawada — Pandit Nehru Bus Station',
  'Vijayawada — Benz Circle',
  'Mumbai — Borivali East',
  'Mumbai — Dadar TT',
  'Pune — Wakad Flyover',
  'Pune — Swargate',
  'Delhi — Kashmere Gate',
  'Jaipur — Sindhi Camp',
  'Pondicherry — Main Stand',
  'Ahmedabad — Paldi',
  'Surat — Adajan',
  'Goa — Panaji Kadamba',
];

// Bidirectional city connections for popular intercity routes.
// Keys and values use normalized lowercase city names.
export const ROUTE_CONNECTIONS = {
  coimbatore: [
    'chennai',
    'madurai',
    'salem',
    'tiruppur',
    'tiruchirappalli',
    'bangalore',
    'kochi',
    'kozhikode',
  ],
  chennai: [
    'coimbatore',
    'madurai',
    'tiruchirappalli',
    'salem',
    'tirunelveli',
    'bangalore',
    'kochi',
    'hyderabad',
    'pondicherry',
  ],
  madurai: ['coimbatore', 'chennai', 'tiruchirappalli'],
  salem: ['coimbatore', 'chennai'],
  tiruppur: ['coimbatore'],
  tiruchirappalli: ['chennai', 'madurai', 'coimbatore'],
  tirunelveli: ['chennai'],
  bangalore: [
    'chennai',
    'coimbatore',
    'mysore',
    'mangalore',
    'hyderabad',
    'kochi',
    'pune',
  ],
  mysore: ['bangalore'],
  mangalore: ['bangalore'],
  hyderabad: ['bangalore', 'chennai', 'vijayawada'],
  vijayawada: ['hyderabad'],
  kochi: ['coimbatore', 'chennai', 'bangalore', 'trivandrum'],
  kozhikode: ['coimbatore'],
  trivandrum: ['kochi'],
  mumbai: ['pune', 'goa'],
  pune: ['mumbai', 'bangalore'],
  delhi: ['jaipur'],
  jaipur: ['delhi'],
  pondicherry: ['chennai'],
  ahmedabad: ['surat'],
  surat: ['ahmedabad'],
  goa: ['mumbai'],
};

export function normalizeCityName(value) {
  const city = (value || '').split(/\s*[—–]\s*|\s+-\s+/)[0].trim().toLowerCase();
  if (city === 'bengaluru') return 'bangalore';
  if (city === 'cochin') return 'kochi';
  if (city === 'trichy') return 'tiruchirappalli';
  if (city === 'mysuru') return 'mysore';
  if (city === 'thiruvananthapuram') return 'trivandrum';
  return city;
}

export function parseStopLabel(label) {
  const parts = (label || '').split('—');
  const city = (parts[0] || '').trim();
  const stop = (parts[1] || '').trim();
  return { label, city, stop };
}

export function getDestinationStopsForSource(fromValue) {
  const fromCityKey = normalizeCityName(fromValue);
  const allowedCities = ROUTE_CONNECTIONS[fromCityKey];

  return STITCH_CITY_STOPS.filter(function (item) {
    const cityKey = normalizeCityName(item);
    if (fromCityKey && cityKey === fromCityKey) {
      return false;
    }
    if (allowedCities && allowedCities.length > 0) {
      return allowedCities.includes(cityKey);
    }
    return true;
  });
}

export const INITIAL_STOPS = [
  {
    id: 'STP-01',
    name: 'Borivali East',
    city: 'Mumbai',
    state: 'Maharashtra',
    landmark: 'Near Western Express Highway',
    type: 'Boarding & Dropping',
    status: 'Active',
  },
  {
    id: 'STP-02',
    name: 'Dadar TT',
    city: 'Mumbai',
    state: 'Maharashtra',
    landmark: 'Opposite Swami Narayan Temple',
    type: 'Boarding & Dropping',
    status: 'Active',
  },
  {
    id: 'STP-03',
    name: 'Wakad Flyover',
    city: 'Pune',
    state: 'Maharashtra',
    landmark: 'Hinjewadi Junction',
    type: 'Boarding & Dropping',
    status: 'Active',
  },
  {
    id: 'STP-04',
    name: 'Swargate Bus Terminal',
    city: 'Pune',
    state: 'Maharashtra',
    landmark: 'Platform 3, Main Terminal',
    type: 'Boarding & Dropping',
    status: 'Active',
  },
  {
    id: 'STP-05',
    name: 'Majestic Kempegowda',
    city: 'Bengaluru',
    state: 'Karnataka',
    landmark: 'BMTC Bay 7, Sakura Lounge',
    type: 'Boarding & Dropping',
    status: 'Active',
  },
  {
    id: 'STP-06',
    name: 'Electronic City Phase 1',
    city: 'Bengaluru',
    state: 'Karnataka',
    landmark: 'Infosys Gate Toll Plaza',
    type: 'Boarding & Dropping',
    status: 'Active',
  },
  {
    id: 'STP-07',
    name: 'Miyapur Cross Roads',
    city: 'Hyderabad',
    state: 'Telangana',
    landmark: 'Near Metro Pillar A604',
    type: 'Boarding & Dropping',
    status: 'Active',
  },
  {
    id: 'STP-08',
    name: 'MGBS Imlibun',
    city: 'Hyderabad',
    state: 'Telangana',
    landmark: 'Platform 12',
    type: 'Boarding & Dropping',
    status: 'Active',
  },
  {
    id: 'STP-09',
    name: 'Kashmere Gate ISBT',
    city: 'Delhi',
    state: 'Delhi',
    landmark: 'Gate 2, Interstate Bay',
    type: 'Boarding',
    status: 'Active',
  },
  {
    id: 'STP-10',
    name: 'Sindhi Camp Terminal',
    city: 'Jaipur',
    state: 'Rajasthan',
    landmark: 'Main Gate, Station Road',
    type: 'Boarding & Dropping',
    status: 'Active',
  },
  {
    id: 'STP-11',
    name: 'Koyambedu Omni Bus Stand',
    city: 'Chennai',
    state: 'Tamil Nadu',
    landmark: 'Platform 4, Gate B',
    type: 'Boarding & Dropping',
    status: 'Active',
  },
  {
    id: 'STP-12',
    name: 'Pondicherry Main Stand',
    city: 'Pondicherry',
    state: 'Puducherry',
    landmark: 'Maraimalai Adigal Salai',
    type: 'Dropping',
    status: 'Active',
  },
  {
    id: 'STP-13',
    name: 'Gandhipuram Terminal',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    landmark: 'Sakura Travel Lounge',
    type: 'Boarding & Dropping',
    status: 'Active',
  },
  {
    id: 'STP-14',
    name: 'Vyttila Mobility Hub',
    city: 'Kochi',
    state: 'Kerala',
    landmark: 'Bay 5, Highway Exit',
    type: 'Boarding & Dropping',
    status: 'Active',
  },
];
