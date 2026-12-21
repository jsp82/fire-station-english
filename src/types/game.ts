export type AppScreen = 'character' | 'station' | 'play';

export type CharacterId = 'hyunbin' | 'taebin';

export interface CharacterProfile {
  id: CharacterId;
  nameKo: string;
  nameEn: string;
  shirtLabelKo: string;
  shirtColor: string;
  spriteSrc: string;
}

export type StationId =
  | 'siheung'
  | 'mokgam'
  | 'songdo'
  | 'daegu'
  | 'incheon';

export type FireTruckType = 'pump' | 'ladder' | 'tanker';
export type AmbulanceType = 'standard' | 'special' | 'rapid';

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
  | 'inside-firetruck'
  | 'inside-ambulance';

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
  | 'high_five'
  | 'thank_firefighter'
  | 'turn_on_siren'
  | 'honk_horn'
  | 'drive_truck'
  | 'use_radio'
  | 'spray_water'
  | 'climb_ladder'
  | 'check_water_tank'
  | 'touch_first_aid'
  | 'listen_heart'
  | 'jump'
  | 'say_hello'
  | 'wear_helmet'
  | 'switch_siheung'
  | 'switch_mokgam'
  | 'switch_songdo'
  | 'switch_daegu'
  | 'switch_incheon'
  | 'select_pump_truck'
  | 'select_ladder_truck'
  | 'select_tanker_truck'
  | 'select_standard_ambulance'
  | 'select_special_ambulance'
  | 'select_rapid_ambulance';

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
  speaker: 'kid' | 'boy' | 'firefighter';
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
    | 'ladder'
    | 'firstaid'
    | 'highfive';
  label?: string;
}
