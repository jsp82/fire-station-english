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
    spriteSrc: `${import.meta.env.BASE_URL}assets/boy-hyunbin.png`,
  },
  taebin: {
    id: 'taebin',
    nameKo: '장태빈',
    nameEn: 'Taebin',
    shirtLabelKo: '민트초록 옷',
    shirtColor: '#76C287',
    spriteSrc: `${import.meta.env.BASE_URL}assets/boy-taebin.png`,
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
    nameEn: '119 Standard Ambulance',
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
    shortDescEn: 'Fast orange-stripe rescue ambulance for narrow streets!',
    badgeColor: '#d97706',
    featuredStationId: 'mokgam',
  },
};

export const FIRE_TRUCK_ORDER: FireTruckType[] = ['pump', 'ladder', 'tanker'];
export const AMBULANCE_ORDER: AmbulanceType[] = ['standard', 'special', 'rapid'];

export function getVehicleInfo(bay: GarageBayConfig): VehicleTypeInfo {
  if (bay.category === 'firetruck') {
    return FIRE_TRUCK_TYPES[bay.vehicleType as FireTruckType];
  }
  return AMBULANCE_TYPES[bay.vehicleType as AmbulanceType];
}

/**
 * 5 Korean Fire Stations — each with a DIFFERENT shutter door count
 * and distinct building structure centered around rolling shutter bays!
 */
export const STATIONS: Record<StationId, StationConfig> = {
  // 1. 시흥시청소방서: 4 Shutter Bays + Right Lobby (Classic Civic Wing)
  siheung: {
    id: 'siheung',
    nameEn: 'SIHEUNG CITY HALL FIRE STATION',
    nameKo: '시흥시청소방서',
    shortKo: '시흥시청',
    cityTag: '시흥시청 (셔터 4)',
    badgeEmoji: '🏛️',
    themeColor: '#dc2626',
    architecture: 'siheung-civic',
    lobbyPosition: 'right',
    lobbyXPercent: 86,
    hoseXPercent: 7,
    bays: [
      { id: 'bay-1', bayNumber: 1, codeKo: '시흥-1', category: 'firetruck', vehicleType: 'pump', xCenterPercent: 20 },
      { id: 'bay-2', bayNumber: 2, codeKo: '시흥-2', category: 'firetruck', vehicleType: 'tanker', xCenterPercent: 36 },
      { id: 'bay-3', bayNumber: 3, codeKo: '시흥-3', category: 'ambulance', vehicleType: 'standard', xCenterPercent: 52 },
      { id: 'bay-4', bayNumber: 4, codeKo: '시흥-4', category: 'ambulance', vehicleType: 'rapid', xCenterPercent: 68 },
    ],
    welcomeBubble: 'Siheung · 4 Shutters!',
    welcomeSpeech:
      'Welcome to Siheung City Hall Fire Station! Walk near a closed shutter to watch it open!',
  },

  // 2. 목감소방서: 3 Shutter Bays + Left Lobby + Warm Brick Watchtower
  mokgam: {
    id: 'mokgam',
    nameEn: 'MOKGAM FIRE STATION',
    nameKo: '목감소방서',
    shortKo: '목감',
    cityTag: '목감 (셔터 3)',
    badgeEmoji: '🌸',
    themeColor: '#ea580c',
    architecture: 'mokgam-cozy',
    lobbyPosition: 'left',
    lobbyXPercent: 18,
    hoseXPercent: 92,
    bays: [
      { id: 'bay-1', bayNumber: 1, codeKo: '목감-1', category: 'firetruck', vehicleType: 'tanker', xCenterPercent: 38 },
      { id: 'bay-2', bayNumber: 2, codeKo: '목감-2', category: 'firetruck', vehicleType: 'pump', xCenterPercent: 58 },
      { id: 'bay-3', bayNumber: 3, codeKo: '목감-3', category: 'ambulance', vehicleType: 'rapid', xCenterPercent: 78 },
    ],
    welcomeBubble: 'Mokgam · 3 Shutters!',
    welcomeSpeech:
      'Welcome to cozy Mokgam Fire Station! There are three big shutters! Walk closer to see inside!',
  },

  // 3. 송도소방서: 5 Shutter Bays + Modern Angled Navy/Red Roofline (Inspired by user ref!)
  songdo: {
    id: 'songdo',
    nameEn: 'SONGDO FIRE STATION',
    nameKo: '송도소방서',
    shortKo: '송도',
    cityTag: '송도 (셔터 5)',
    badgeEmoji: '🏙️',
    themeColor: '#0284c7',
    architecture: 'songdo-modern',
    lobbyPosition: 'right',
    lobbyXPercent: 90,
    hoseXPercent: 5,
    bays: [
      { id: 'bay-1', bayNumber: 1, codeKo: '송도-1', category: 'firetruck', vehicleType: 'ladder', xCenterPercent: 16 },
      { id: 'bay-2', bayNumber: 2, codeKo: '송도-2', category: 'firetruck', vehicleType: 'pump', xCenterPercent: 31 },
      { id: 'bay-3', bayNumber: 3, codeKo: '송도-3', category: 'firetruck', vehicleType: 'tanker', xCenterPercent: 46 },
      { id: 'bay-4', bayNumber: 4, codeKo: '송도-4', category: 'ambulance', vehicleType: 'special', xCenterPercent: 61 },
      { id: 'bay-5', bayNumber: 5, codeKo: '송도-5', category: 'ambulance', vehicleType: 'standard', xCenterPercent: 76 },
    ],
    welcomeBubble: 'Songdo · 5 Shutters!',
    welcomeSpeech:
      'Hello from Songdo Fire Station! Five shutters are lined up! Walk near a door to open it!',
  },

  // 4. 대구달서소방서: 4 Shutter Bays Split (2 Left + Central Main 119 Lobby + 2 Right)
  daegu: {
    id: 'daegu',
    nameEn: 'DAEGU DALSEO FIRE STATION',
    nameKo: '대구달서소방서',
    shortKo: '대구달서',
    cityTag: '대구달서 (2+2)',
    badgeEmoji: '🗼',
    themeColor: '#d97706',
    architecture: 'daegu-split',
    lobbyPosition: 'center',
    lobbyXPercent: 50,
    hoseXPercent: 6,
    bays: [
      { id: 'bay-1', bayNumber: 1, codeKo: '달서-1', category: 'firetruck', vehicleType: 'ladder', xCenterPercent: 17 },
      { id: 'bay-2', bayNumber: 2, codeKo: '달서-2', category: 'firetruck', vehicleType: 'pump', xCenterPercent: 33 },
      { id: 'bay-3', bayNumber: 3, codeKo: '달서-3', category: 'ambulance', vehicleType: 'standard', xCenterPercent: 67 },
      { id: 'bay-4', bayNumber: 4, codeKo: '달서-4', category: 'ambulance', vehicleType: 'special', xCenterPercent: 83 },
    ],
    welcomeBubble: 'Daegu Dalseo · Split!',
    welcomeSpeech:
      'Welcome to Daegu Dalseo Fire Station! Two shutters are on the left, two on the right, and the firefighter door is in the middle!',
  },

  // 5. 인천강서소방서: 6 Shutter Bays Grand HQ (ALL 3 Fire Trucks + ALL 3 Ambulances!)
  incheon: {
    id: 'incheon',
    nameEn: 'INCHEON GANGSEO FIRE STATION',
    nameKo: '인천강서소방서',
    shortKo: '인천강서',
    cityTag: '인천강서 (셔터 6)',
    badgeEmoji: '✈️',
    themeColor: '#0f766e',
    architecture: 'incheon-hq',
    lobbyPosition: 'left',
    lobbyXPercent: 11,
    hoseXPercent: 95,
    bays: [
      { id: 'bay-1', bayNumber: 1, codeKo: '강서-1', category: 'firetruck', vehicleType: 'ladder', xCenterPercent: 24 },
      { id: 'bay-2', bayNumber: 2, codeKo: '강서-2', category: 'firetruck', vehicleType: 'pump', xCenterPercent: 37 },
      { id: 'bay-3', bayNumber: 3, codeKo: '강서-3', category: 'firetruck', vehicleType: 'tanker', xCenterPercent: 50 },
      { id: 'bay-4', bayNumber: 4, codeKo: '강서-4', category: 'ambulance', vehicleType: 'standard', xCenterPercent: 63 },
      { id: 'bay-5', bayNumber: 5, codeKo: '강서-5', category: 'ambulance', vehicleType: 'special', xCenterPercent: 76 },
      { id: 'bay-6', bayNumber: 6, codeKo: '강서-6', category: 'ambulance', vehicleType: 'rapid', xCenterPercent: 89 },
    ],
    welcomeBubble: 'Incheon · 6 Shutters!',
    welcomeSpeech:
      'Whoa! Incheon Gangseo Fire Station has six huge shutters! All three fire trucks and three ambulances are inside!',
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
 * tailored to the current fire station, view, active bay, and shutter state!
 */
export function getThreeExampleActions(
  stationId: StationId,
  view: SceneView,
  zone: CourtyardZone,
  activeBay: GarageBayConfig | null,
  activeShutterState: ShutterState | null
): [SuggestedAction, SuggestedAction, SuggestedAction] {
  const station = STATIONS[stationId];

  // Inside the Fire Station — Meeting the Firefighter!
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

  // Inside the Fire Truck Cockpit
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

  // Inside the 119 Ambulance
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

  // Courtyard: standing next to an OPEN fire truck bay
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
          korean: '구급차 셔터로 걸어가자!',
          emoji: '🚑',
          accent: 'blue',
        },
      ];
    }

    if (activeBay.vehicleType === 'tanker') {
      return [
        {
          id: 'check_water_tank',
          english: 'Check the water tank!',
          korean: '물탱크를 살펴보자!',
          emoji: '💧',
          accent: 'blue',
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
          accent: 'emerald',
        },
      ];
    }

    return [
      {
        id: 'touch_firetruck',
        english: 'Touch the fire truck!',
        korean: '펌프차를 만져보자!',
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
        id: 'go_ambulance',
        english: 'Go to the ambulance!',
        korean: '구급차 셔터로 가자!',
        emoji: '🚑',
        accent: 'blue',
      },
    ];
  }

  // Courtyard: standing next to an OPEN ambulance bay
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

  // Courtyard: standing next to the Hose
  if (zone === 'hose') {
    return [
      {
        id: 'spray_water',
        english: 'Spray water!',
        korean: '소방호스로 물을 뿌려보자!',
        emoji: '💦',
        accent: 'blue',
      },
      {
        id: 'go_firetruck',
        english: 'Go to the fire truck!',
        korean: '소방차 셔터로 가자!',
        emoji: '🚒',
        accent: 'red',
      },
      {
        id: 'enter_station',
        english: 'Go inside the fire station!',
        korean: '소방서 안으로 들어가자!',
        emoji: '🧑‍🚒',
        accent: 'emerald',
      },
    ];
  }

  // Courtyard Default (Shutters closed — invite child to walk near a shutter!)
  const secondBayNum = Math.min(2, station.bays.length);
  return [
    {
      id: 'go_firetruck',
      english: 'Go to the fire truck!',
      korean: '소방차 셔터 앞으로 걸어가기!',
      emoji: '🚒',
      accent: 'red',
    },
    {
      id: 'go_ambulance',
      english: 'Go to the ambulance!',
      korean: '구급차 셔터 앞으로 걸어가기!',
      emoji: '🚑',
      accent: 'blue',
    },
    {
      id: secondBayNum === 2 ? 'enter_station' : 'enter_station',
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
