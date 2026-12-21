import { ActionId, CourtyardZone, SceneView, StationId } from '../types/game';

export interface ParseContext {
  stationId: StationId;
  view: SceneView;
  zone: CourtyardZone;
}

export interface ParsedCommand {
  action: ActionId;
  matchedPhrase: string;
}

function normalize(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasAny(text: string, terms: string[]): boolean {
  return terms.some((t) => text.includes(t));
}

export function parseEnglishCommand(
  rawTranscript: string,
  ctx: ParseContext
): ParsedCommand | null {
  const t = normalize(rawTranscript);
  if (!t) return null;

  // 1. Station travel commands (5 Korean fire stations)
  if (hasAny(t, ['siheung', 'shihung', 'city hall', 'see hung'])) {
    return { action: 'switch_siheung', matchedPhrase: 'Go to Siheung Fire Station!' };
  }
  if (hasAny(t, ['mokgam', 'mok gum', 'mock gum', 'mockam'])) {
    return { action: 'switch_mokgam', matchedPhrase: 'Go to Mokgam Fire Station!' };
  }
  if (hasAny(t, ['songdo', 'song do', 'sungdo'])) {
    return { action: 'switch_songdo', matchedPhrase: 'Go to Songdo Fire Station!' };
  }
  if (hasAny(t, ['daegu', 'dalseo', 'taegu', 'day goo'])) {
    return { action: 'switch_daegu', matchedPhrase: 'Go to Daegu Dalseo Fire Station!' };
  }
  if (hasAny(t, ['incheon', 'seobu', 'seo bu', 'inchon', 'west', 'gangseo'])) {
    return { action: 'switch_incheon', matchedPhrase: 'Go to Incheon Seobu Fire Station!' };
  }

  // 2. Exit vehicle OR go outside from fire station interior
  if (ctx.view !== 'courtyard') {
    if (
      hasAny(t, [
        'get out',
        'go out',
        'come out',
        'step out',
        'exit',
        'outside',
        'leave',
        'back outside',
        'bye',
      ])
    ) {
      return { action: 'exit_vehicle', matchedPhrase: 'Go outside!' };
    }
  }

  // 3. Inside Fire Station — Firefighter & Paramedic!
  if (ctx.view === 'inside-station') {
    if (hasAny(t, ['paramedic', 'medic', 'doctor', 'nurse', 'emt', 'ambulance helper'])) {
      return { action: 'meet_paramedic', matchedPhrase: 'Hello, paramedic!' };
    }
    if (hasAny(t, ['high five', 'hi five', 'high 5', 'give me five'])) {
      return { action: 'high_five', matchedPhrase: 'High five!' };
    }
    if (hasAny(t, ['thank you', 'thanks', 'thank', 'hero'])) {
      return { action: 'thank_firefighter', matchedPhrase: 'Thank you!' };
    }
    if (hasAny(t, ['helmet', 'hat', 'try on', 'put on'])) {
      return { action: 'wear_helmet', matchedPhrase: 'Put on the helmet!' };
    }
    if (hasAny(t, ['hello', 'hi', 'hey', 'halo', 'firefighter', 'fireman', 'meet'])) {
      return { action: 'meet_firefighter', matchedPhrase: 'Hello, firefighter!' };
    }
  }

  // 4. Inside Ladder Truck or Hose Fire Truck
  if (ctx.view === 'inside-ladder-truck' || ctx.view === 'inside-hose-truck') {
    if (
      hasAny(t, [
        'announce',
        'announcement',
        'speaker',
        'megaphone',
        'attention',
        'clear the road',
        'make way',
        'broadcast',
        'message',
      ])
    ) {
      return { action: 'announce_pa', matchedPhrase: 'Make an announcement!' };
    }
    if (hasAny(t, ['raise', 'ladder', 'up high', 'lift', 'extend'])) {
      return { action: 'raise_ladder', matchedPhrase: 'Raise the ladder!' };
    }
    if (hasAny(t, ['siren', 'silent', 'wee woo', 'we woo', 'light', 'alarm', 'turn on'])) {
      return { action: 'turn_on_siren', matchedPhrase: 'Turn on the siren!' };
    }
    if (hasAny(t, ['horn', 'honk', 'hunk', 'beep', 'toot'])) {
      return { action: 'honk_horn', matchedPhrase: 'Honk the horn!' };
    }
    if (hasAny(t, ['radio', 'talk', 'call', '119', 'microphone'])) {
      return { action: 'use_radio', matchedPhrase: 'Use the radio!' };
    }
    if (hasAny(t, ['drive', 'move', 'go', 'start', 'engine', 'steer', 'wheel', 'vroom'])) {
      return { action: 'drive_truck', matchedPhrase: 'Drive the fire truck!' };
    }
    if (hasAny(t, ['water', 'spray', 'hose', 'pump', 'splash'])) {
      return { action: 'spray_water', matchedPhrase: 'Spray water!' };
    }
  }

  // 5. Inside 119 Ambulance or Hospital Ambulance
  if (ctx.view === 'inside-119-ambulance' || ctx.view === 'inside-hospital-ambulance') {
    if (
      hasAny(t, [
        'announce',
        'announcement',
        'speaker',
        'megaphone',
        'attention',
        'clear the road',
        'make way',
        'broadcast',
        'message',
      ])
    ) {
      return { action: 'announce_pa', matchedPhrase: 'Make an announcement!' };
    }
    if (hasAny(t, ['drive', 'move', 'go', 'start', 'engine', 'steer', 'wheel', 'vroom'])) {
      return { action: 'drive_truck', matchedPhrase: 'Drive the ambulance!' };
    }
    if (hasAny(t, ['horn', 'honk', 'beep'])) {
      return { action: 'honk_horn', matchedPhrase: 'Honk the horn!' };
    }
    if (hasAny(t, ['bed', 'stretcher', 'blanket', 'pillow', 'hospital bed'])) {
      return { action: 'check_hospital_bed', matchedPhrase: 'Check the hospital bed!' };
    }
    if (hasAny(t, ['first aid', 'kit', 'box', 'bandage', 'medicine', 'bag', 'touch', 'open'])) {
      return { action: 'touch_first_aid', matchedPhrase: 'Touch the first aid kit!' };
    }
    if (hasAny(t, ['heart', 'listen', 'stethoscope', 'beat', 'doctor', 'check', 'monitor'])) {
      return { action: 'listen_heart', matchedPhrase: 'Listen to my heart!' };
    }
    if (hasAny(t, ['siren', 'silent', 'light', 'wee woo', 'we woo', 'alarm', 'turn on'])) {
      return { action: 'turn_on_siren', matchedPhrase: 'Turn on the siren!' };
    }
  }

  // 6. Shutter & Door Numbers
  if (hasAny(t, ['close shutter', 'close the shutter', 'close door', 'close the door', 'shut'])) {
    return { action: 'close_shutter', matchedPhrase: 'Close the shutter!' };
  }
  if (hasAny(t, ['open shutter', 'open the shutter', 'open door', 'open the door', 'shutter up'])) {
    return { action: 'open_shutter', matchedPhrase: 'Open the shutter!' };
  }
  if (hasAny(t, ['door 1', 'door one', 'bay 1', 'shutter 1', 'number 1'])) {
    return { action: 'go_bay_1', matchedPhrase: 'Go to door 1!' };
  }
  if (hasAny(t, ['door 2', 'door two', 'bay 2', 'shutter 2', 'number 2'])) {
    return { action: 'go_bay_2', matchedPhrase: 'Go to door 2!' };
  }
  if (hasAny(t, ['door 3', 'door three', 'bay 3', 'shutter 3', 'number 3'])) {
    return { action: 'go_bay_3', matchedPhrase: 'Go to door 3!' };
  }
  if (hasAny(t, ['door 4', 'door four', 'bay 4', 'shutter 4', 'number 4'])) {
    return { action: 'go_bay_4', matchedPhrase: 'Go to door 4!' };
  }
  if (hasAny(t, ['door 5', 'door five', 'bay 5', 'shutter 5', 'number 5'])) {
    return { action: 'go_bay_5', matchedPhrase: 'Go to door 5!' };
  }
  if (hasAny(t, ['door 6', 'door six', 'bay 6', 'shutter 6', 'number 6'])) {
    return { action: 'go_bay_6', matchedPhrase: 'Go to door 6!' };
  }

  // 7. Go inside Fire Station (meet Firefighter & Paramedic)
  if (
    hasAny(t, [
      'fire station',
      'station',
      'building',
      'firefighter',
      'fireman',
      'paramedic',
      'medic',
      'office',
    ]) &&
    !hasAny(t, ['truck', 'ambulance'])
  ) {
    return { action: 'enter_station', matchedPhrase: 'Go inside the fire station!' };
  }

  // 8. Vehicle entering / riding / specific 2+2 vehicle selection
  const wantsEnter = hasAny(t, [
    'get in',
    'get into',
    'getting',
    'go in',
    'go inside',
    'inside',
    'enter',
    'ride',
    'sit in',
    'sit inside',
    'drive',
    'hop in',
  ]);
  const wantsTouch = hasAny(t, ['touch', 'catch', 'pat', 'feel', 'tap', 'check', 'look at']);

  const mentionsHospitalAmb = hasAny(t, ['hospital ambulance', 'green ambulance', 'hospital']);
  const mentions119Amb = hasAny(t, ['119 ambulance', 'red ambulance']);
  const mentionsLadderTruck = hasAny(t, ['ladder truck', 'ladder fire', 'ladder']);
  const mentionsHoseTruck = hasAny(t, ['hose truck', 'hose fire', 'pump truck', 'water truck']);
  const mentionsTruck = hasAny(t, ['fire truck', 'firetruck', 'fire track', 'truck', 'track']);
  const mentionsAmbulance = hasAny(t, ['ambulance', 'ambulence', 'evidence', '119 car']);

  if (wantsEnter && (mentionsHospitalAmb || mentions119Amb || mentionsAmbulance)) {
    return { action: 'enter_ambulance', matchedPhrase: 'Go inside the ambulance!' };
  }
  if (wantsEnter && (mentionsLadderTruck || mentionsHoseTruck || mentionsTruck)) {
    return { action: 'enter_firetruck', matchedPhrase: 'Get in the fire truck!' };
  }
  if (wantsEnter) {
    if (ctx.zone === 'ambulance') {
      return { action: 'enter_ambulance', matchedPhrase: 'Go inside the ambulance!' };
    }
    if (ctx.zone === 'building') {
      return { action: 'enter_station', matchedPhrase: 'Go inside the fire station!' };
    }
    return { action: 'enter_firetruck', matchedPhrase: 'Get in the fire truck!' };
  }

  // Climb ladder
  if (hasAny(t, ['climb', 'crime', 'go up'])) {
    return { action: 'climb_ladder', matchedPhrase: 'Climb the ladder!' };
  }

  // Spray water
  if (hasAny(t, ['spray', 'play water', 'shoot water', 'splash', 'squirt', 'water'])) {
    return { action: 'spray_water', matchedPhrase: 'Spray water!' };
  }

  // Select specific 2 Fire Trucks & 2 Ambulances
  if (mentionsHospitalAmb) {
    return { action: 'select_hospital_ambulance', matchedPhrase: 'Go to the hospital ambulance!' };
  }
  if (mentions119Amb) {
    return { action: 'select_119_ambulance', matchedPhrase: 'Go to the 119 ambulance!' };
  }
  if (mentionsLadderTruck && !wantsTouch) {
    return { action: 'select_ladder_truck', matchedPhrase: 'Go to the ladder truck!' };
  }
  if (mentionsHoseTruck && !wantsTouch) {
    return { action: 'select_hose_truck', matchedPhrase: 'Go to the hose fire truck!' };
  }

  if (wantsTouch && mentionsAmbulance) {
    return { action: 'touch_ambulance', matchedPhrase: 'Touch the ambulance!' };
  }
  if (wantsTouch && mentionsTruck) {
    return { action: 'touch_firetruck', matchedPhrase: 'Touch the fire truck!' };
  }
  if (wantsTouch) {
    return ctx.zone === 'ambulance'
      ? { action: 'touch_ambulance', matchedPhrase: 'Touch the ambulance!' }
      : { action: 'touch_firetruck', matchedPhrase: 'Touch the fire truck!' };
  }

  if (mentionsTruck) {
    return { action: 'go_firetruck', matchedPhrase: 'Go to the fire truck!' };
  }
  if (mentionsAmbulance) {
    return { action: 'go_ambulance', matchedPhrase: 'Go to the ambulance!' };
  }

  if (hasAny(t, ['siren', 'silent', 'wee woo'])) {
    return { action: 'turn_on_siren', matchedPhrase: 'Turn on the siren!' };
  }
  if (hasAny(t, ['horn', 'honk', 'beep'])) {
    return { action: 'honk_horn', matchedPhrase: 'Honk the horn!' };
  }
  if (hasAny(t, ['helmet', 'hat', 'cap'])) {
    return { action: 'wear_helmet', matchedPhrase: 'Put on the helmet!' };
  }
  if (hasAny(t, ['jump', 'hop', 'yay', 'hooray'])) {
    return { action: 'jump', matchedPhrase: 'Jump up!' };
  }
  if (hasAny(t, ['hello', 'hi', 'hey', 'halo', 'wave'])) {
    return { action: 'say_hello', matchedPhrase: 'Say hello!' };
  }
  if (hasAny(t, ['left', 'walk left', 'go left'])) {
    return { action: 'walk_left', matchedPhrase: 'Walk left!' };
  }
  if (hasAny(t, ['right', 'walk right', 'go right'])) {
    return { action: 'walk_right', matchedPhrase: 'Walk right!' };
  }

  return null;
}
