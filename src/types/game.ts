export type AppScreen = 'character' | 'station' | 'play';

export type CharacterId = 'hyunbin' | 'taebin';

export interface CharacterProfile {
  id: CharacterId;
  nameKo: string;
  nameEn: string;
  shirtLabelKo: string;
  shirtColor: string;
  spriteSrc: string;
  rigPrefix: string;
}

export type StationId =
  | 'siheung'
  | 'mokgam'
  | 'songdo'
  | 'daegu'
  | 'incheon';

// 2 Fire Trucks + 2 Ambulances (User Req #1)
export type FireTruckType = 'ladder' | 'hose';
export type AmbulanceType = 'amb119' | 'hospital';

export type VehicleCategory = 'firetruck' | 'ambulance';
export type AnyVehicleType = FireTruckType | AmbulanceType;

export interface VehicleTypeInfo {
  id: AnyVehicleType;
  category: VehicleCategory;
  nameEn: string;
  nameKo: string;
  emoji: string;
  shortDescEn: string;
  badgeColor: string;
  spriteSrc: string;
  interiorImage: string;
  interiorView: SceneView;
  featuredStationId: StationId;
}

export type ShutterState = 'closed' | 'opening' | 'open';

export interface BoxRect {
  left: number; // %
  top: number; // %
  width: number; // %
  height: number; // %
}

export interface GarageBayConfig {
  id: string;
  bayNumber: number;
  codeKo: string;
  category: VehicleCategory;
  vehicleType: AnyVehicleType;
  xCenterPercent: number;
  shutterRect: BoxRect;
}

export type SceneView =
  | 'courtyard'
  | 'inside-station'
  | 'inside-ladder-truck'
  | 'inside-hose-truck'
  | 'inside-119-ambulance'
  | 'inside-hospital-ambulance';

export type CourtyardZone =
  | 'center'
  | 'firetruck'
  | 'ambulance'
  | 'hose'
  | 'building';

export type BoyPose =
  | 'idle'
  | 'walking'
  | 'talking'
  | 'touching'
  | 'jumping'
  | 'waving'
  | 'spraying'
  | 'riding'
  | 'climbing'
  | 'listening';

export type ActionId =
  | 'go_firetruck'
  | 'go_ambulance'
  | 'go_hose'
  | 'go_center'
  | 'go_bay_1'
  | 'go_bay_2'
  | 'go_bay_3'
  | 'go_bay_4'
  | 'go_bay_5'
  | 'go_bay_6'
  | 'open_shutter'
  | 'close_shutter'
  | 'walk_left'
  | 'walk_right'
  | 'touch_firetruck'
  | 'touch_ambulance'
  | 'touch_hose'
  | 'touch_ladder'
  | 'enter_station'
  | 'enter_firetruck'
  | 'enter_ambulance'
  | 'exit_vehicle'
  | 'meet_firefighter'
  | 'meet_paramedic'
  | 'high_five'
  | 'thank_firefighter'
  | 'turn_on_siren'
  | 'honk_horn'
  | 'drive_truck'
  | 'announce_pa'
  | 'use_radio'
  | 'spray_water'
  | 'climb_ladder'
  | 'raise_ladder'
  | 'touch_first_aid'
  | 'listen_heart'
  | 'check_hospital_bed'
  | 'jump'
  | 'say_hello'
  | 'wear_helmet'
  | 'switch_siheung'
  | 'switch_mokgam'
  | 'switch_songdo'
  | 'switch_daegu'
  | 'switch_incheon'
  | 'select_ladder_truck'
  | 'select_hose_truck'
  | 'select_119_ambulance'
  | 'select_hospital_ambulance';

export interface SuggestedAction {
  id: ActionId;
  english: string;
  korean: string;
  emoji: string;
  accent: 'red' | 'blue' | 'amber' | 'emerald' | 'purple';
}

export interface StationConfig {
  id: StationId;
  nameEn: string;
  nameKo: string;
  shortKo: string;
  regionKo: string;
  summaryKo: string;
  badgeEmoji: string;
  themeColor: string;
  courtyardImage: string;
  cameraZoom?: number;
  cameraOriginY?: number;
  signboard: BoxRect;
  lobbyRect: BoxRect;
  boyStartX: number;
  boyGroundY: number;
  bays: GarageBayConfig[];
  welcomeBubble: string;
  welcomeSpeech: string;
}

export interface BadgeItem {
  id: string;
  titleEn: string;
  titleKo: string;
  emoji: string;
  descriptionEn: string;
}

export interface SpeechLogEntry {
  id: number;
  speaker: 'kid' | 'boy' | 'firefighter' | 'paramedic';
  text: string;
  timestamp: string;
}

export interface ActiveEffect {
  type:
    | 'siren'
    | 'water'
    | 'horn'
    | 'sparkle'
    | 'heartbeat'
    | 'radio'
    | 'announce'
    | 'driving'
    | 'ladder'
    | 'firstaid'
    | 'highfive';
  label?: string;
}
