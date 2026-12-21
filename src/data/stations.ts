import {
  AmbulanceType,
  BadgeItem,
  CharacterId,
  CharacterProfile,
  CourtyardZone,
  FireTruckType,
  GarageBayConfig,
  SceneView,
  ShutterState,
  StationConfig,
  StationId,
  SuggestedAction,
  VehicleTypeInfo,
} from '../types/game';

export const CHARACTERS: Record<CharacterId, CharacterProfile> = {
  hyunbin: {
    id: 'hyunbin',
    nameKo: '장현빈',
    nameEn: 'Hyunbin',
    shirtLabelKo: '하늘색 옷',
    shirtColor: '#6BA7D6',
    spriteSrc: '/assets/boy-hyunbin.png',
  },
  taebin: {
    id: 'taebin',
    nameKo: '장태빈',
    nameEn: 'Taebin',
    shirtLabelKo: '민트초록 옷',
    shirtColor: '#76C287',
    spriteSrc: '/assets/boy-taebin.png',
  },
};

export const CHARACTER_ORDER: CharacterId[] = ['hyunbin', 'taebin'];

export const FIRE_TRUCK_TYPES: Record<FireTruckType, VehicleTypeInfo> = {
  pump: {
    id: 'pump',
    category: 'firetruck',
    nameEn: 'Pump Fire Truck',
    nameKo: '펌프차',
    emoji: '🚒',
    shortDescEn: 'Pumps strong water to put out fires!',
    badgeColor: '#dc2626',
    featuredStationId: 'siheung',
  },
  ladder: {
    id: 'ladder',
    category: 'firetruck',
    nameEn: 'Ladder Fire Truck',
    nameKo: '고가사다리차',
    emoji: '⬆️',
    shortDescEn: 'Has a super tall ladder for high buildings!',
    badgeColor: '#ea580c',
    featuredStationId: 'songdo',
  },
  tanker: {
    id: 'tanker',
    category: 'firetruck',
    nameEn: 'Water Tanker Truck',
    nameKo: '물탱크차',
    emoji: '💧',
    shortDescEn: 'Carries a giant tank full of water!',
    badgeColor: '#b91c1c',
    featuredStationId: 'mokgam',
  },
};

export const AMBULANCE_TYPES: Record<AmbulanceType, VehicleTypeInfo> = {
  standard: {
    id: 'standard',
    category: 'ambulance',
    nameEn: '119 Ambulance',
    nameKo: '일반 119 구급차',
    emoji: '🚑',
    shortDescEn: 'Helps sick or hurt people quickly!',
    badgeColor: '#e11d48',
    featuredStationId: 'siheung',
  },
  special: {
    id: 'special',
    category: 'ambulance',
    nameEn: 'Special ICU Ambulance',
    nameKo: '특수 음압 구급차',
    emoji: '🏥',
    shortDescEn: 'Big blue-and-red high-roof special care ambulance!',
    badgeColor: '#0284c7',
    featuredStationId: 'songdo',
  },
  rapid: {
    id: 'rapid',
    category: 'ambulance',
    nameEn: 'Rapid Rescue Ambulance',
    nameKo: '신속 출동 구급차',
    emoji: '🚐',
    shortDescEn: 'Fast orange rescue ambulance for narrow streets!',
    badgeColor: '#d97706',
    featuredStationId: 'mokgam',
  },
};

export function getVehicleInfo(bay: GarageBayConfig): VehicleTypeInfo {
  if (bay.category === 'firetruck') {
    return FIRE_TRUCK_TYPES[bay.vehicleType as FireTruckType];
  }
  return AMBULANCE_TYPES[bay.vehicleType as AmbulanceType];
}

/**
 * 5 Distinct Studio Ghibli Watercolor Korean Fire Stations!
 * Each signboard, lobby door, and rolling shutter rect is pixel-aligned
 * to the exact garage openings in its hand-painted 16:9 illustration.
 */
export const STATIONS: Record<StationId, StationConfig> = {
  // 1. 시흥시청소방서: 4 Bays + Right Glass Lobby
  siheung: {
    id: 'siheung',
    nameEn: 'Siheung City Hall Fire Station',
    nameKo: '시흥시청소방서',
    shortKo: '시흥시청',
    regionKo: '경기 시흥',
    summaryKo: '셔터 4개 · 펌프차 · 물탱크차 · 구급차 2종',
    badgeEmoji: '🏛️',
    themeColor: '#dc2626',
    courtyardImage: '/assets/station-siheung.jpg',
    signboard: { left: 31.2, top: 28.9, width: 37.6, height: 6.3 },
    lobbyRect: { left: 78.3, top: 61.5, width: 9.2, height: 20.2 },
    boyStartX: 50,
    boyGroundY: 94,
    bays: [
      {
        id: 'bay-1',
        bayNumber: 1,
        codeKo: '시흥-1',
        category: 'firetruck',
        vehicleType: 'pump',
        xCenterPercent: 21,
        shutterRect: { left: 13.8, top: 54.0, width: 14.5, height: 27.6 },
      },
      {
        id: 'bay-2',
        bayNumber: 2,
        codeKo: '시흥-2',
        category: 'firetruck',
        vehicleType: 'tanker',
        xCenterPercent: 37.3,
        shutterRect: { left: 30.2, top: 54.0, width: 14.2, height: 27.6 },
      },
      {
        id: 'bay-3',
        bayNumber: 3,
        codeKo: '시흥-3',
        category: 'ambulance',
        vehicleType: 'standard',
        xCenterPercent: 53.4,
        shutterRect: { left: 46.3, top: 54.0, width: 14.2, height: 27.6 },
      },
      {
        id: 'bay-4',
        bayNumber: 4,
        codeKo: '시흥-4',
        category: 'ambulance',
        vehicleType: 'rapid',
        xCenterPercent: 69.2,
        shutterRect: { left: 62.3, top: 54.0, width: 13.9, height: 27.6 },
      },
    ],
    welcomeBubble: 'Siheung Fire Station!',
    welcomeSpeech:
      'Welcome to Siheung City Hall Fire Station! Walk near a shutter to watch it open!',
  },

  // 2. 목감소방서: 3 Large Bays + Left Lobby + Tile-Roof Watchtower
  mokgam: {
    id: 'mokgam',
    nameEn: 'Mokgam Fire Station',
    nameKo: '목감소방서',
    shortKo: '목감',
    regionKo: '경기 시흥 목감',
    summaryKo: '셔터 3개 · 한옥 망루 · 물탱크차 · 펌프차 · 구급차',
    badgeEmoji: '🌸',
    themeColor: '#ea580c',
    courtyardImage: '/assets/station-mokgam.jpg',
    signboard: { left: 32.3, top: 37.8, width: 33.4, height: 10.2 },
    lobbyRect: { left: 14.6, top: 62.0, width: 13.8, height: 21.6 },
    boyStartX: 52,
    boyGroundY: 95,
    bays: [
      {
        id: 'bay-1',
        bayNumber: 1,
        codeKo: '목감-1',
        category: 'firetruck',
        vehicleType: 'tanker',
        xCenterPercent: 39.5,
        shutterRect: { left: 31.3, top: 54.8, width: 16.4, height: 29.0 },
      },
      {
        id: 'bay-2',
        bayNumber: 2,
        codeKo: '목감-2',
        category: 'firetruck',
        vehicleType: 'pump',
        xCenterPercent: 58.4,
        shutterRect: { left: 50.4, top: 54.8, width: 16.0, height: 29.0 },
      },
      {
        id: 'bay-3',
        bayNumber: 3,
        codeKo: '목감-3',
        category: 'ambulance',
        vehicleType: 'rapid',
        xCenterPercent: 76.9,
        shutterRect: { left: 69.0, top: 54.8, width: 15.8, height: 29.0 },
      },
    ],
    welcomeBubble: 'Mokgam Fire Station!',
    welcomeSpeech:
      'Welcome to cozy Mokgam Fire Station! There are three big shutters! Say where to go!',
  },

  // 3. 송도소방서: 5 Modern Bays + Right Lobby + Skyscrapers & Coastal Bridge
  songdo: {
    id: 'songdo',
    nameEn: 'Songdo Fire Station',
    nameKo: '송도소방서',
    shortKo: '송도',
    regionKo: '인천 송도',
    summaryKo: '셔터 5개 · 고가사다리차 · 펌프차 · 물탱크차 · 구급차 2종',
    badgeEmoji: '🏙️',
    themeColor: '#0284c7',
    courtyardImage: '/assets/station-songdo.jpg',
    signboard: { left: 35.8, top: 29.6, width: 29.8, height: 6.4 },
    lobbyRect: { left: 81.2, top: 61.5, width: 9.8, height: 17.6 },
    boyStartX: 50,
    boyGroundY: 94,
    bays: [
      {
        id: 'bay-1',
        bayNumber: 1,
        codeKo: '송도-1',
        category: 'firetruck',
        vehicleType: 'ladder',
        xCenterPercent: 17.8,
        shutterRect: { left: 11.7, top: 56.2, width: 12.2, height: 22.8 },
      },
      {
        id: 'bay-2',
        bayNumber: 2,
        codeKo: '송도-2',
        category: 'firetruck',
        vehicleType: 'pump',
        xCenterPercent: 31.8,
        shutterRect: { left: 25.8, top: 56.2, width: 12.1, height: 22.8 },
      },
      {
        id: 'bay-3',
        bayNumber: 3,
        codeKo: '송도-3',
        category: 'firetruck',
        vehicleType: 'tanker',
        xCenterPercent: 46.0,
        shutterRect: { left: 40.0, top: 56.2, width: 12.0, height: 22.8 },
      },
      {
        id: 'bay-4',
        bayNumber: 4,
        codeKo: '송도-4',
        category: 'ambulance',
        vehicleType: 'special',
        xCenterPercent: 59.9,
        shutterRect: { left: 53.9, top: 56.2, width: 12.0, height: 22.8 },
      },
      {
        id: 'bay-5',
        bayNumber: 5,
        codeKo: '송도-5',
        category: 'ambulance',
        vehicleType: 'standard',
        xCenterPercent: 73.8,
        shutterRect: { left: 67.9, top: 56.2, width: 11.9, height: 22.8 },
      },
    ],
    welcomeBubble: 'Songdo Fire Station!',
    welcomeSpeech:
      'Hello from Songdo Fire Station! Five shutters are lined up! Walk near a door to open it!',
  },

  // 4. 대구달서소방서: Split 2+2 Bays + Central Grand Lobby + Apsan & 83 Tower
  daegu: {
    id: 'daegu',
    nameEn: 'Daegu Dalseo Fire Station',
    nameKo: '대구달서소방서',
    shortKo: '대구달서',
    regionKo: '대구 달서',
    summaryKo: '셔터 2+2 분할형 · 중앙 현관 · 고가사다리차 · 구급차 2종',
    badgeEmoji: '🗼',
    themeColor: '#d97706',
    courtyardImage: '/assets/station-daegu.jpg',
    signboard: { left: 38.5, top: 35.6, width: 23.0, height: 6.4 },
    lobbyRect: { left: 41.2, top: 60.0, width: 17.6, height: 21.5 },
    boyStartX: 50,
    boyGroundY: 95,
    bays: [
      {
        id: 'bay-1',
        bayNumber: 1,
        codeKo: '달서-1',
        category: 'firetruck',
        vehicleType: 'ladder',
        xCenterPercent: 15.4,
        shutterRect: { left: 9.0, top: 58.8, width: 12.8, height: 22.8 },
      },
      {
        id: 'bay-2',
        bayNumber: 2,
        codeKo: '달서-2',
        category: 'firetruck',
        vehicleType: 'pump',
        xCenterPercent: 29.9,
        shutterRect: { left: 23.5, top: 58.8, width: 12.8, height: 22.8 },
      },
      {
        id: 'bay-3',
        bayNumber: 3,
        codeKo: '달서-3',
        category: 'ambulance',
        vehicleType: 'standard',
        xCenterPercent: 70.5,
        shutterRect: { left: 64.2, top: 58.8, width: 12.5, height: 22.8 },
      },
      {
        id: 'bay-4',
        bayNumber: 4,
        codeKo: '달서-4',
        category: 'ambulance',
        vehicleType: 'special',
        xCenterPercent: 84.5,
        shutterRect: { left: 78.2, top: 58.8, width: 12.7, height: 22.8 },
      },
    ],
    welcomeBubble: 'Daegu Dalseo Station!',
    welcomeSpeech:
      'Welcome to Daegu Dalseo Fire Station! Two shutters are on the left and two on the right!',
  },

  // 5. 인천강서소방서: 6 Bays Grand HQ (ALL 3 Fire Trucks + ALL 3 Ambulances!)
  incheon: {
    id: 'incheon',
    nameEn: 'Incheon Gangseo Fire Station',
    nameKo: '인천강서소방서',
    shortKo: '인천강서',
    regionKo: '인천 강서',
    summaryKo: '셔터 6개 본부형 · 소방차 3종 & 구급차 3종 모두!',
    badgeEmoji: '✈️',
    themeColor: '#0f766e',
    courtyardImage: '/assets/station-incheon.jpg',
    signboard: { left: 31.4, top: 31.0, width: 37.2, height: 7.4 },
    lobbyRect: { left: 9.0, top: 61.5, width: 10.6, height: 18.0 },
    boyStartX: 52,
    boyGroundY: 94,
    bays: [
      {
        id: 'bay-1',
        bayNumber: 1,
        codeKo: '강서-1',
        category: 'firetruck',
        vehicleType: 'ladder',
        xCenterPercent: 26.4,
        shutterRect: { left: 21.5, top: 57.2, width: 9.8, height: 22.4 },
      },
      {
        id: 'bay-2',
        bayNumber: 2,
        codeKo: '강서-2',
        category: 'firetruck',
        vehicleType: 'pump',
        xCenterPercent: 38.1,
        shutterRect: { left: 33.2, top: 57.2, width: 9.9, height: 22.4 },
      },
      {
        id: 'bay-3',
        bayNumber: 3,
        codeKo: '강서-3',
        category: 'firetruck',
        vehicleType: 'tanker',
        xCenterPercent: 50.0,
        shutterRect: { left: 44.9, top: 57.2, width: 10.1, height: 22.4 },
      },
      {
        id: 'bay-4',
        bayNumber: 4,
        codeKo: '강서-4',
        category: 'ambulance',
        vehicleType: 'standard',
        xCenterPercent: 61.8,
        shutterRect: { left: 56.8, top: 57.2, width: 10.0, height: 22.4 },
      },
      {
        id: 'bay-5',
        bayNumber: 5,
        codeKo: '강서-5',
        category: 'ambulance',
        vehicleType: 'special',
        xCenterPercent: 73.5,
        shutterRect: { left: 68.5, top: 57.2, width: 10.0, height: 22.4 },
      },
      {
        id: 'bay-6',
        bayNumber: 6,
        codeKo: '강서-6',
        category: 'ambulance',
        vehicleType: 'rapid',
        xCenterPercent: 85.3,
        shutterRect: { left: 80.3, top: 57.2, width: 10.0, height: 22.4 },
      },
    ],
    welcomeBubble: 'Incheon Gangseo!',
    welcomeSpeech:
      'Whoa! Incheon Gangseo Fire Station has six big shutters! All fire trucks and ambulances are here!',
  },
};

export const STATION_ORDER: StationId[] = [
  'siheung',
  'mokgam',
  'songdo',
  'daegu',
  'incheon',
];

/**
 * Always returns EXACTLY 3 clear, kid-friendly English example actions
 * tailored to the current fire station, view, active bay, and shutter state.
 */
export function getThreeExampleActions(
  _stationId: StationId,
  view: SceneView,
  _zone: CourtyardZone,
  activeBay: GarageBayConfig | null,
  activeShutterState: ShutterState | null
): [SuggestedAction, SuggestedAction, SuggestedAction] {
  if (view === 'inside-station') {
    return [
      {
        id: 'meet_firefighter',
        english: 'Hello, firefighter!',
        korean: '소방관님 안녕하세요!',
        emoji: '🧑‍🚒',
        accent: 'amber',
      },
      {
        id: 'high_five',
        english: 'High five!',
        korean: '하이파이브 해요!',
        emoji: '🙌',
        accent: 'emerald',
      },
      {
        id: 'exit_vehicle',
        english: 'Go outside!',
        korean: '소방서 밖으로 나가자!',
        emoji: '🚪',
        accent: 'blue',
      },
    ];
  }

  if (view === 'inside-firetruck') {
    return [
      {
        id: 'turn_on_siren',
        english: 'Turn on the siren!',
        korean: '사이렌을 켜자!',
        emoji: '🚨',
        accent: 'red',
      },
      {
        id: 'honk_horn',
        english: 'Honk the horn!',
        korean: '빵빵 경적을 울려보자!',
        emoji: '📯',
        accent: 'amber',
      },
      {
        id: 'exit_vehicle',
        english: 'Get out of the truck!',
        korean: '소방차에서 내리자!',
        emoji: '🚪',
        accent: 'blue',
      },
    ];
  }

  if (view === 'inside-ambulance') {
    return [
      {
        id: 'touch_first_aid',
        english: 'Touch the first aid kit!',
        korean: '구급상자를 만져보자!',
        emoji: '🩹',
        accent: 'red',
      },
      {
        id: 'listen_heart',
        english: 'Listen to my heart!',
        korean: '내 심장 소리를 들어보자!',
        emoji: '🩺',
        accent: 'emerald',
      },
      {
        id: 'exit_vehicle',
        english: 'Get out of the ambulance!',
        korean: '구급차에서 내리자!',
        emoji: '🚪',
        accent: 'blue',
      },
    ];
  }

  if (activeBay && activeBay.category === 'firetruck' && activeShutterState === 'open') {
    if (activeBay.vehicleType === 'ladder') {
      return [
        {
          id: 'climb_ladder',
          english: 'Climb the ladder!',
          korean: '사다리차에 올라가자!',
          emoji: '⬆️',
          accent: 'amber',
        },
        {
          id: 'enter_firetruck',
          english: 'Get in the fire truck!',
          korean: '소방차에 타보자!',
          emoji: '🚒',
          accent: 'red',
        },
        {
          id: 'go_ambulance',
          english: 'Go to the ambulance!',
          korean: '구급차 셔터로 가자!',
          emoji: '🚑',
          accent: 'blue',
        },
      ];
    }

    return [
      {
        id: 'touch_firetruck',
        english: 'Touch the fire truck!',
        korean: '소방차를 만져보자!',
        emoji: '✋',
        accent: 'amber',
      },
      {
        id: 'enter_firetruck',
        english: 'Get in the fire truck!',
        korean: '소방차에 타보자!',
        emoji: '🚒',
        accent: 'red',
      },
      {
        id: 'spray_water',
        english: 'Spray water!',
        korean: '물을 뿌려보자!',
        emoji: '💦',
        accent: 'blue',
      },
    ];
  }

  if (activeBay && activeBay.category === 'ambulance' && activeShutterState === 'open') {
    return [
      {
        id: 'touch_ambulance',
        english: 'Touch the ambulance!',
        korean: '구급차를 만져보자!',
        emoji: '✋',
        accent: 'amber',
      },
      {
        id: 'enter_ambulance',
        english: 'Go inside the ambulance!',
        korean: '구급차 안에 들어가자!',
        emoji: '🚑',
        accent: 'red',
      },
      {
        id: 'enter_station',
        english: 'Go inside the fire station!',
        korean: '소방관님 만나러 들어가자!',
        emoji: '🧑‍🚒',
        accent: 'emerald',
      },
    ];
  }

  return [
    {
      id: 'go_firetruck',
      english: 'Go to the fire truck!',
      korean: '소방차 셔터로 걸어가기!',
      emoji: '🚒',
      accent: 'red',
    },
    {
      id: 'go_ambulance',
      english: 'Go to the ambulance!',
      korean: '구급차 셔터로 걸어가기!',
      emoji: '🚑',
      accent: 'blue',
    },
    {
      id: 'enter_station',
      english: 'Go inside the fire station!',
      korean: '소방관님 만나러 들어가기!',
      emoji: '🧑‍🚒',
      accent: 'emerald',
    },
  ];
}

export const EXPLORER_BADGES: BadgeItem[] = [
  {
    id: 'shutter',
    titleEn: 'Shutter Opener',
    titleKo: '셔터 마법사',
    emoji: '🚪',
    descriptionEn: 'Walk near a closed shutter to watch it open!',
  },
  {
    id: 'firefighter',
    titleEn: 'Firefighter Friend',
    titleKo: '소방관 친구',
    emoji: '🧑‍🚒',
    descriptionEn: 'Go inside the fire station and meet the firefighter!',
  },
  {
    id: 'toucher',
    titleEn: 'Curious Hands',
    titleKo: '호기심 손길',
    emoji: '✋',
    descriptionEn: 'Touch a fire truck, ambulance, or hose!',
  },
  {
    id: 'driver',
    titleEn: 'Junior Driver',
    titleKo: '꼬마 소방차 탑승',
    emoji: '🚒',
    descriptionEn: 'Get inside a fire truck!',
  },
  {
    id: 'siren',
    titleEn: 'Siren Hero',
    titleKo: '사이렌 히어로',
    emoji: '🚨',
    descriptionEn: 'Turn on the emergency siren!',
  },
  {
    id: 'water',
    titleEn: 'Water Splasher',
    titleKo: '물줄기 대장',
    emoji: '💦',
    descriptionEn: 'Spray water with the fire hose!',
  },
  {
    id: 'medic',
    titleEn: '119 Helper',
    titleKo: '119 꼬마 구급대원',
    emoji: '🩺',
    descriptionEn: 'Explore inside a 119 ambulance!',
  },
  {
    id: 'traveler',
    titleEn: '5-Station Explorer',
    titleKo: '5개 소방서 완주',
    emoji: '🇰🇷',
    descriptionEn: 'Visit all 5 Korean fire stations!',
  },
];
