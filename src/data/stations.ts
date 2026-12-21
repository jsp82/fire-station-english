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
    rigPrefix: 'hyunbin',
  },
  taebin: {
    id: 'taebin',
    nameKo: '장태빈',
    nameEn: 'Taebin',
    shirtLabelKo: '민트초록 옷',
    shirtColor: '#76C287',
    spriteSrc: '/assets/boy-taebin.png',
    rigPrefix: 'taebin',
  },
};

export const CHARACTER_ORDER: CharacterId[] = ['hyunbin', 'taebin'];

// 2 Fire Trucks: 사다리 소방차 & 소방 호수가 달린 소방차
export const FIRE_TRUCK_TYPES: Record<FireTruckType, VehicleTypeInfo> = {
  ladder: {
    id: 'ladder',
    category: 'firetruck',
    nameEn: 'Ladder Fire Truck',
    nameKo: '사다리 소방차',
    emoji: '⬆️',
    shortDescEn: 'Has a super tall silver ladder to reach high buildings!',
    badgeColor: '#ea580c',
    spriteSrc: '/assets/vehicles/truck-ladder.png',
    interiorImage: '/assets/inside-ladder-truck.jpg',
    interiorView: 'inside-ladder-truck',
    featuredStationId: 'songdo',
  },
  hose: {
    id: 'hose',
    category: 'firetruck',
    nameEn: 'Hose Fire Truck',
    nameKo: '소방호스 소방차',
    emoji: '🚒',
    shortDescEn: 'Carries big coiled fire hoses to spray strong water!',
    badgeColor: '#dc2626',
    spriteSrc: '/assets/vehicles/truck-hose.png',
    interiorImage: '/assets/inside-firetruck.jpg',
    interiorView: 'inside-hose-truck',
    featuredStationId: 'siheung',
  },
};

// 2 Ambulances: 119 앰뷸런스 & 병원용 앰뷸런스
export const AMBULANCE_TYPES: Record<AmbulanceType, VehicleTypeInfo> = {
  amb119: {
    id: 'amb119',
    category: 'ambulance',
    nameEn: '119 Ambulance',
    nameKo: '119 앰뷸런스',
    emoji: '🚑',
    shortDescEn: 'Yellow and red 119 ambulance that rushes to help!',
    badgeColor: '#e11d48',
    spriteSrc: '/assets/vehicles/amb-119.png',
    interiorImage: '/assets/inside-ambulance.jpg',
    interiorView: 'inside-119-ambulance',
    featuredStationId: 'siheung',
  },
  hospital: {
    id: 'hospital',
    category: 'ambulance',
    nameEn: 'Hospital Ambulance',
    nameKo: '병원용 앰뷸런스',
    emoji: '🏥',
    shortDescEn: 'Green-light hospital ambulance that takes patients safely to the hospital!',
    badgeColor: '#10b981',
    spriteSrc: '/assets/vehicles/amb-hospital.png',
    interiorImage: '/assets/inside-hospital-ambulance.jpg',
    interiorView: 'inside-hospital-ambulance',
    featuredStationId: 'siheung',
  },
};

export function getVehicleInfo(bay: GarageBayConfig): VehicleTypeInfo {
  if (bay.category === 'firetruck') {
    return FIRE_TRUCK_TYPES[bay.vehicleType as FireTruckType];
  }
  return AMBULANCE_TYPES[bay.vehicleType as AmbulanceType];
}

export const STATIONS: Record<StationId, StationConfig> = {
  // 1. 시흥시청소방서: 4 Bays — 호스 소방차, 사다리 소방차, 119 앰뷸런스, 병원용 앰뷸런스
  siheung: {
    id: 'siheung',
    nameEn: 'Siheung City Hall Fire Station',
    nameKo: '시흥시청소방서',
    shortKo: '시흥시청',
    regionKo: '경기 시흥',
    summaryKo: '셔터 4개 · 호스·사다리 소방차 · 119·병원 앰뷸런스',
    badgeEmoji: '🏛️',
    themeColor: '#dc2626',
    courtyardImage: '/assets/station-siheung.jpg',
    cameraZoom: 1.24,
    cameraOriginY: 88,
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
        vehicleType: 'hose',
        xCenterPercent: 21,
        shutterRect: { left: 13.8, top: 54.0, width: 14.5, height: 27.6 },
      },
      {
        id: 'bay-2',
        bayNumber: 2,
        codeKo: '시흥-2',
        category: 'firetruck',
        vehicleType: 'ladder',
        xCenterPercent: 37.3,
        shutterRect: { left: 30.2, top: 54.0, width: 14.2, height: 27.6 },
      },
      {
        id: 'bay-3',
        bayNumber: 3,
        codeKo: '시흥-3',
        category: 'ambulance',
        vehicleType: 'amb119',
        xCenterPercent: 53.4,
        shutterRect: { left: 46.3, top: 54.0, width: 14.2, height: 27.6 },
      },
      {
        id: 'bay-4',
        bayNumber: 4,
        codeKo: '시흥-4',
        category: 'ambulance',
        vehicleType: 'hospital',
        xCenterPercent: 69.2,
        shutterRect: { left: 62.3, top: 54.0, width: 13.9, height: 27.6 },
      },
    ],
    welcomeBubble: 'Siheung Fire Station!',
    welcomeSpeech:
      'Welcome to Siheung City Hall Fire Station! Walk near a shutter to watch the fire truck or ambulance come out!',
  },

  // 2. 목감소방서: 3 Large Bays — 소방호스 소방차, 사다리 소방차, 병원용 앰뷸런스
  mokgam: {
    id: 'mokgam',
    nameEn: 'Mokgam Fire Station',
    nameKo: '목감소방서',
    shortKo: '목감',
    regionKo: '경기 시흥 목감',
    summaryKo: '셔터 3개 · 한옥 망루 · 호스·사다리 소방차 · 병원 앰뷸런스',
    badgeEmoji: '🌸',
    themeColor: '#ea580c',
    courtyardImage: '/assets/station-mokgam.jpg',
    cameraZoom: 1.22,
    cameraOriginY: 90,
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
        vehicleType: 'hose',
        xCenterPercent: 39.5,
        shutterRect: { left: 31.3, top: 54.8, width: 16.4, height: 29.0 },
      },
      {
        id: 'bay-2',
        bayNumber: 2,
        codeKo: '목감-2',
        category: 'firetruck',
        vehicleType: 'ladder',
        xCenterPercent: 58.4,
        shutterRect: { left: 50.4, top: 54.8, width: 16.0, height: 29.0 },
      },
      {
        id: 'bay-3',
        bayNumber: 3,
        codeKo: '목감-3',
        category: 'ambulance',
        vehicleType: 'hospital',
        xCenterPercent: 76.9,
        shutterRect: { left: 69.0, top: 54.8, width: 15.8, height: 29.0 },
      },
    ],
    welcomeBubble: 'Mokgam Fire Station!',
    welcomeSpeech:
      'Welcome to cozy Mokgam Fire Station! There are three big shutters! Say where to go!',
  },

  // 3. 송도소방서: 5 Modern Bays
  songdo: {
    id: 'songdo',
    nameEn: 'Songdo Fire Station',
    nameKo: '송도소방서',
    shortKo: '송도',
    regionKo: '인천 송도',
    summaryKo: '셔터 5개 · 사다리·호스 소방차 · 119·병원 앰뷸런스',
    badgeEmoji: '🏙️',
    themeColor: '#0284c7',
    courtyardImage: '/assets/station-songdo.jpg',
    cameraZoom: 1.18,
    cameraOriginY: 88,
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
        vehicleType: 'hose',
        xCenterPercent: 31.8,
        shutterRect: { left: 25.8, top: 56.2, width: 12.1, height: 22.8 },
      },
      {
        id: 'bay-3',
        bayNumber: 3,
        codeKo: '송도-3',
        category: 'firetruck',
        vehicleType: 'hose',
        xCenterPercent: 46.0,
        shutterRect: { left: 40.0, top: 56.2, width: 12.0, height: 22.8 },
      },
      {
        id: 'bay-4',
        bayNumber: 4,
        codeKo: '송도-4',
        category: 'ambulance',
        vehicleType: 'hospital',
        xCenterPercent: 59.9,
        shutterRect: { left: 53.9, top: 56.2, width: 12.0, height: 22.8 },
      },
      {
        id: 'bay-5',
        bayNumber: 5,
        codeKo: '송도-5',
        category: 'ambulance',
        vehicleType: 'amb119',
        xCenterPercent: 73.8,
        shutterRect: { left: 67.9, top: 56.2, width: 11.9, height: 22.8 },
      },
    ],
    welcomeBubble: 'Songdo Fire Station!',
    welcomeSpeech:
      'Hello from Songdo Fire Station! Five shutters are lined up! Walk near a door to open it!',
  },

  // 4. 대구달서소방서: 2+2 Split Bays + Central Lobby
  daegu: {
    id: 'daegu',
    nameEn: 'Daegu Dalseo Fire Station',
    nameKo: '대구달서소방서',
    shortKo: '대구달서',
    regionKo: '대구 달서',
    summaryKo: '셔터 2+2 · 중앙 현관 · 사다리·호스 소방차 · 119·병원 앰뷸런스',
    badgeEmoji: '🗼',
    themeColor: '#d97706',
    courtyardImage: '/assets/station-daegu.jpg',
    cameraZoom: 1.16,
    cameraOriginY: 90,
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
        vehicleType: 'hose',
        xCenterPercent: 29.9,
        shutterRect: { left: 23.5, top: 58.8, width: 12.8, height: 22.8 },
      },
      {
        id: 'bay-3',
        bayNumber: 3,
        codeKo: '달서-3',
        category: 'ambulance',
        vehicleType: 'amb119',
        xCenterPercent: 70.5,
        shutterRect: { left: 64.2, top: 58.8, width: 12.5, height: 22.8 },
      },
      {
        id: 'bay-4',
        bayNumber: 4,
        codeKo: '달서-4',
        category: 'ambulance',
        vehicleType: 'hospital',
        xCenterPercent: 84.5,
        shutterRect: { left: 78.2, top: 58.8, width: 12.7, height: 22.8 },
      },
    ],
    welcomeBubble: 'Daegu Dalseo Station!',
    welcomeSpeech:
      'Welcome to Daegu Dalseo Fire Station! Two fire trucks on the left and two ambulances on the right!',
  },

  // 5. 인천서부소방서: 6 Bays Grand HQ
  incheon: {
    id: 'incheon',
    nameEn: 'Incheon Seobu Fire Station',
    nameKo: '인천서부소방서',
    shortKo: '인천서부',
    regionKo: '인천 서구',
    summaryKo: '셔터 6개 본부형 · 사다리·호스 소방차 · 119·병원 앰뷸런스',
    badgeEmoji: '✈️',
    themeColor: '#0f766e',
    courtyardImage: '/assets/station-incheon.jpg',
    cameraZoom: 1.16,
    cameraOriginY: 88,
    signboard: { left: 31.4, top: 31.0, width: 37.2, height: 7.4 },
    lobbyRect: { left: 9.0, top: 61.5, width: 10.6, height: 18.0 },
    boyStartX: 52,
    boyGroundY: 94,
    bays: [
      {
        id: 'bay-1',
        bayNumber: 1,
        codeKo: '서부-1',
        category: 'firetruck',
        vehicleType: 'ladder',
        xCenterPercent: 26.4,
        shutterRect: { left: 21.5, top: 57.2, width: 9.8, height: 22.4 },
      },
      {
        id: 'bay-2',
        bayNumber: 2,
        codeKo: '서부-2',
        category: 'firetruck',
        vehicleType: 'hose',
        xCenterPercent: 38.1,
        shutterRect: { left: 33.2, top: 57.2, width: 9.9, height: 22.4 },
      },
      {
        id: 'bay-3',
        bayNumber: 3,
        codeKo: '서부-3',
        category: 'firetruck',
        vehicleType: 'hose',
        xCenterPercent: 50.0,
        shutterRect: { left: 44.9, top: 57.2, width: 10.1, height: 22.4 },
      },
      {
        id: 'bay-4',
        bayNumber: 4,
        codeKo: '서부-4',
        category: 'ambulance',
        vehicleType: 'amb119',
        xCenterPercent: 61.8,
        shutterRect: { left: 56.8, top: 57.2, width: 10.0, height: 22.4 },
      },
      {
        id: 'bay-5',
        bayNumber: 5,
        codeKo: '서부-5',
        category: 'ambulance',
        vehicleType: 'hospital',
        xCenterPercent: 73.5,
        shutterRect: { left: 68.5, top: 57.2, width: 10.0, height: 22.4 },
      },
      {
        id: 'bay-6',
        bayNumber: 6,
        codeKo: '서부-6',
        category: 'ambulance',
        vehicleType: 'amb119',
        xCenterPercent: 85.3,
        shutterRect: { left: 80.3, top: 57.2, width: 10.0, height: 22.4 },
      },
    ],
    welcomeBubble: 'Incheon Seobu!',
    welcomeSpeech:
      'Whoa! Incheon Seobu Fire Station has six big shutters! Tap or say which door to open!',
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
 * Always returns 3 contextual, kid-friendly English example actions
 * covering the 2 Fire Trucks, 2 Ambulances, 4 Vehicle Interiors, and Firefighter + Paramedic!
 */
export function getThreeExampleActions(
  _stationId: StationId,
  view: SceneView,
  _zone: CourtyardZone,
  activeBay: GarageBayConfig | null,
  activeShutterState: ShutterState | null
): [SuggestedAction, SuggestedAction, SuggestedAction] {
  // Inside Fire Station — Meet BOTH Firefighter & Paramedic!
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
        id: 'meet_paramedic',
        english: 'Hello, paramedic!',
        korean: '구급대원님 안녕하세요!',
        emoji: '🩺',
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

  // Inside Ladder Fire Truck
  if (view === 'inside-ladder-truck') {
    return [
      {
        id: 'turn_on_siren',
        english: 'Turn on the siren!',
        korean: '싸이렌을 울려보자!',
        emoji: '🚨',
        accent: 'red',
      },
      {
        id: 'announce_pa',
        english: 'Make an announcement!',
        korean: '안내 방송 멘트를 해보자!',
        emoji: '📢',
        accent: 'amber',
      },
      {
        id: 'drive_truck',
        english: 'Drive the fire truck!',
        korean: '소방차를 움직여보자!',
        emoji: '🚒',
        accent: 'blue',
      },
    ];
  }

  // Inside Hose Fire Truck
  if (view === 'inside-hose-truck') {
    return [
      {
        id: 'turn_on_siren',
        english: 'Turn on the siren!',
        korean: '싸이렌을 울려보자!',
        emoji: '🚨',
        accent: 'red',
      },
      {
        id: 'announce_pa',
        english: 'Make an announcement!',
        korean: '안내 방송 멘트를 해보자!',
        emoji: '📢',
        accent: 'amber',
      },
      {
        id: 'drive_truck',
        english: 'Drive the fire truck!',
        korean: '소방차를 움직여보자!',
        emoji: '🚒',
        accent: 'blue',
      },
    ];
  }

  // Inside 119 Ambulance
  if (view === 'inside-119-ambulance') {
    return [
      {
        id: 'turn_on_siren',
        english: 'Turn on the siren!',
        korean: '119 싸이렌을 울려보자!',
        emoji: '🚨',
        accent: 'red',
      },
      {
        id: 'announce_pa',
        english: 'Make an announcement!',
        korean: '길 비켜달라고 안내 멘트하자!',
        emoji: '📢',
        accent: 'amber',
      },
      {
        id: 'drive_truck',
        english: 'Drive the ambulance!',
        korean: '119 구급차를 출발시켜보자!',
        emoji: '🚑',
        accent: 'emerald',
      },
    ];
  }

  // Inside Hospital Ambulance
  if (view === 'inside-hospital-ambulance') {
    return [
      {
        id: 'turn_on_siren',
        english: 'Turn on the siren!',
        korean: '녹색 경광등 싸이렌을 켜자!',
        emoji: '🚨',
        accent: 'emerald',
      },
      {
        id: 'announce_pa',
        english: 'Make an announcement!',
        korean: '병원 이송 안내 멘트를 해보자!',
        emoji: '📢',
        accent: 'amber',
      },
      {
        id: 'drive_truck',
        english: 'Drive the ambulance!',
        korean: '병원용 구급차를 출발시켜보자!',
        emoji: '🏥',
        accent: 'blue',
      },
    ];
  }

  // Courtyard: After a Fire Truck emerged out of its shutter!
  if (activeBay && activeBay.category === 'firetruck' && activeShutterState === 'open') {
    if (activeBay.vehicleType === 'ladder') {
      return [
        {
          id: 'enter_firetruck',
          english: 'Get in the ladder truck!',
          korean: '사다리 소방차 안에 타보자!',
          emoji: '⬆️',
          accent: 'red',
        },
        {
          id: 'climb_ladder',
          english: 'Climb the ladder!',
          korean: '사다리에 올라가보자!',
          emoji: '✨',
          accent: 'amber',
        },
        {
          id: 'go_ambulance',
          english: 'Go to the ambulance!',
          korean: '앰뷸런스 셔터로 가자!',
          emoji: '🚑',
          accent: 'blue',
        },
      ];
    }

    return [
      {
        id: 'enter_firetruck',
        english: 'Get in the hose truck!',
        korean: '호스 소방차 안에 타보자!',
        emoji: '🚒',
        accent: 'red',
      },
      {
        id: 'spray_water',
        english: 'Spray water!',
        korean: '소방호스로 물을 뿌려보자!',
        emoji: '💦',
        accent: 'blue',
      },
      {
        id: 'go_ambulance',
        english: 'Go to the ambulance!',
        korean: '앰뷸런스 셔터로 가자!',
        emoji: '🚑',
        accent: 'emerald',
      },
    ];
  }

  // Courtyard: After an Ambulance emerged out of its shutter!
  if (activeBay && activeBay.category === 'ambulance' && activeShutterState === 'open') {
    const isHospital = activeBay.vehicleType === 'hospital';
    return [
      {
        id: 'enter_ambulance',
        english: isHospital
          ? 'Go inside the hospital ambulance!'
          : 'Go inside the 119 ambulance!',
        korean: isHospital
          ? '병원용 앰뷸런스 안에 들어가자!'
          : '119 앰뷸런스 안에 들어가자!',
        emoji: isHospital ? '🏥' : '🚑',
        accent: 'red',
      },
      {
        id: 'touch_ambulance',
        english: 'Touch the ambulance!',
        korean: '앰뷸런스를 만져보자!',
        emoji: '✋',
        accent: 'amber',
      },
      {
        id: 'enter_station',
        english: 'Go inside the fire station!',
        korean: '소방관·구급대원 만나러 들어가자!',
        emoji: '🧑‍🚒',
        accent: 'emerald',
      },
    ];
  }

  // Courtyard Default (Shutters closed)
  return [
    {
      id: 'go_firetruck',
      english: 'Go to the fire truck!',
      korean: '소방차 셔터로 가서 열기!',
      emoji: '🚒',
      accent: 'red',
    },
    {
      id: 'go_ambulance',
      english: 'Go to the ambulance!',
      korean: '앰뷸런스 셔터로 가서 열기!',
      emoji: '🚑',
      accent: 'blue',
    },
    {
      id: 'enter_station',
      english: 'Go inside the fire station!',
      korean: '소방관·구급대원 만나러 들어가기!',
      emoji: '🧑‍🚒',
      accent: 'emerald',
    },
  ];
}

export const EXPLORER_BADGES: BadgeItem[] = [
  {
    id: 'shutter',
    titleEn: 'Shutter Opener',
    titleKo: '셔터 출동 마법사',
    emoji: '🚪',
    descriptionEn: 'Open a garage shutter and watch the truck come out!',
  },
  {
    id: 'firefighter',
    titleEn: 'Firefighter Friend',
    titleKo: '소방관 친구',
    emoji: '🧑‍🚒',
    descriptionEn: 'Meet the firefighter inside the fire station!',
  },
  {
    id: 'paramedic',
    titleEn: 'Paramedic Pal',
    titleKo: '구급대원 친구',
    emoji: '🩺',
    descriptionEn: 'Say hello to the 119 paramedic inside the station!',
  },
  {
    id: 'driver',
    titleEn: 'Junior Driver',
    titleKo: '꼬마 소방차 탑승',
    emoji: '🚒',
    descriptionEn: 'Get inside the ladder truck or hose fire truck!',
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
    titleEn: 'Ambulance Explorer',
    titleKo: '앰뷸런스 탐험가',
    emoji: '🚑',
    descriptionEn: 'Explore inside the 119 or hospital ambulance!',
  },
  {
    id: 'traveler',
    titleEn: '5-Station Explorer',
    titleKo: '5개 소방서 완주',
    emoji: '🇰🇷',
    descriptionEn: 'Visit all 5 Korean fire stations!',
  },
];
