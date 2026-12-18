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

export interface GarageBayConfig {
  id: string; // e.g., 'bay-1'
  bayNumber: number; // 1..6
  codeKo: string; // e.g., '시흥-1'
  category: VehicleCategory;
  vehicleType: AnyVehicleType;
  xCenterPercent: number; // Horizontal center of this bay on stage (0-100)
}

export type StationArchitectureStyle =
  | 'siheung-civic' // 4 bays + right lobby + upper-left 119 panel
  | 'mokgam-cozy' // 3 bays + left lobby + warm terracotta watchtower
  | 'songdo-modern' // 5 bays + sleek blue/red angled fascia (like uploaded ref!) + right lobby
  | 'daegu-split' // 4 bays split 2 + central 119 lobby + 2 + 83 Tower backdrop
  | 'incheon-hq'; // 6 bays grand HQ (all 3 fire trucks + all 3 ambulances!) + left lobby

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
  cityTag: string;
  badgeEmoji: string;
  themeColor: string;
  architecture: StationArchitectureStyle;
  lobbyPosition: 'left' | 'center' | 'right';
  lobbyXPercent: number;
  hoseXPercent: number;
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
