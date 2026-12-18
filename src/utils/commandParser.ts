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

/**
 * Kid-friendly English voice intent parser supporting:
 * - 5 Korean fire stations (Siheung, Mokgam, Songdo, Daegu Dalseo, Incheon Gangseo)
 * - 3 fire truck types (Pump, Ladder, Water Tanker)
 * - 3 ambulance types (Standard, Special ICU, Rapid Rescue)
 * - Entering the fire station to meet the firefighter!
 */
export function parseEnglishCommand(
  rawTranscript: string,
  ctx: ParseContext
): ParsedCommand | null {
  const t = normalize(rawTranscript);
  if (!t) return null;

  // 1. Station travel commands (5 Korean fire stations)
  if (hasAny(t, ['siheung', 'shihung', 'city hall', 'see hung', 'she hung'])) {
    return { action: 'switch_siheung', matchedPhrase: 'Go to Siheung Fire Station!' };
  }
  if (hasAny(t, ['mokgam', 'mok gum', 'mock gum', 'mockam', 'mo gam'])) {
    return { action: 'switch_mokgam', matchedPhrase: 'Go to Mokgam Fire Station!' };
  }
  if (hasAny(t, ['songdo', 'song do', 'song though', 'sungdo'])) {
    return { action: 'switch_songdo', matchedPhrase: 'Go to Songdo Fire Station!' };
  }
  if (hasAny(t, ['daegu', 'dalseo', 'taegu', 'day goo', 'dal seo', 'dal so'])) {
    return { action: 'switch_daegu', matchedPhrase: 'Go to Daegu Dalseo Fire Station!' };
  }
  if (hasAny(t, ['incheon', 'gangseo', 'inchon', 'gang so', 'gang seo'])) {
    return { action: 'switch_incheon', matchedPhrase: 'Go to Incheon Gangseo Fire Station!' };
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
        'bye truck',
        'bye ambulance',
        'bye firefighter',
      ])
    ) {
      return { action: 'exit_vehicle', matchedPhrase: 'Go outside!' };
    }
  }

  // 3. Inside Fire Station — Meeting the Firefighter!
  if (ctx.view === 'inside-station') {
    if (hasAny(t, ['high five', 'hi five', 'high 5', 'give me five', 'clap'])) {
      return { action: 'high_five', matchedPhrase: 'High five!' };
    }
    if (hasAny(t, ['thank you', 'thanks', 'thank', 'hero', 'awesome', 'cool'])) {
      return { action: 'thank_firefighter', matchedPhrase: 'Thank you, firefighter!' };
    }
    if (hasAny(t, ['helmet', 'hat', 'try on', 'put on'])) {
      return { action: 'wear_helmet', matchedPhrase: 'Try on the helmet!' };
    }
    if (
      hasAny(t, [
        'hello',
        'hi',
        'hey',
        'halo',
        'firefighter',
        'fireman',
        'meet',
        'nice to meet',
        'talk',
      ])
    ) {
      return { action: 'meet_firefighter', matchedPhrase: 'Hello, firefighter!' };
    }
  }

  // 4. Inside Fire Truck specific commands
  if (ctx.view === 'inside-firetruck') {
    if (
      hasAny(t, [
        'siren',
        'silent',
        'wee woo',
        'we woo',
        'light',
        'lights',
        'alarm',
        'red button',
        'push button',
        'turn on',
      ])
    ) {
      return { action: 'turn_on_siren', matchedPhrase: 'Turn on the siren!' };
    }
    if (hasAny(t, ['horn', 'honk', 'hunk', 'beep', 'toot', 'sound'])) {
      return { action: 'honk_horn', matchedPhrase: 'Honk the horn!' };
    }
    if (hasAny(t, ['radio', 'talk', 'call', '119', 'microphone'])) {
      return { action: 'use_radio', matchedPhrase: 'Use the radio!' };
    }
    if (hasAny(t, ['drive', 'steer', 'wheel', 'ride', 'vroom'])) {
      return { action: 'drive_truck', matchedPhrase: 'Drive the fire truck!' };
    }
    if (hasAny(t, ['water', 'spray', 'pump', 'splash'])) {
      return { action: 'spray_water', matchedPhrase: 'Spray water!' };
    }
  }

  // 5. Inside Ambulance specific commands
  if (ctx.view === 'inside-ambulance') {
    if (
      hasAny(t, [
        'first aid',
        'first-aid',
        'kit',
        'box',
        'bandage',
        'medicine',
        'bag',
        'touch',
        'open',
      ])
    ) {
      return { action: 'touch_first_aid', matchedPhrase: 'Touch the first aid kit!' };
    }
    if (
      hasAny(t, [
        'heart',
        'listen',
        'stethoscope',
        'beat',
        'doctor',
        'check',
        'healthy',
        'monitor',
      ])
    ) {
      return { action: 'listen_heart', matchedPhrase: 'Listen to my heart!' };
    }
    if (hasAny(t, ['siren', 'silent', 'light', 'beep', 'wee woo'])) {
      return { action: 'turn_on_siren', matchedPhrase: 'Turn on the siren!' };
    }
  }

  // 5.5 Rolling Shutter & Specific Bay Door Commands
  if (hasAny(t, ['close shutter', 'close the shutter', 'close door', 'close the door', 'shut the door', 'shut'])) {
    return { action: 'close_shutter', matchedPhrase: 'Close the shutter!' };
  }
  if (hasAny(t, ['open shutter', 'open the shutter', 'open door', 'open the door', 'shutter up'])) {
    return { action: 'open_shutter', matchedPhrase: 'Open the shutter!' };
  }
  if (hasAny(t, ['door 1', 'door one', 'bay 1', 'bay one', 'shutter 1', 'shutter one', 'number 1', 'number one'])) {
    return { action: 'go_bay_1', matchedPhrase: 'Go to door 1!' };
  }
  if (hasAny(t, ['door 2', 'door two', 'bay 2', 'bay two', 'shutter 2', 'shutter two', 'number 2', 'number two'])) {
    return { action: 'go_bay_2', matchedPhrase: 'Go to door 2!' };
  }
  if (hasAny(t, ['door 3', 'door three', 'bay 3', 'bay three', 'shutter 3', 'shutter three', 'number 3', 'number three'])) {
    return { action: 'go_bay_3', matchedPhrase: 'Go to door 3!' };
  }
  if (hasAny(t, ['door 4', 'door four', 'bay 4', 'bay four', 'shutter 4', 'shutter four', 'number 4', 'number four'])) {
    return { action: 'go_bay_4', matchedPhrase: 'Go to door 4!' };
  }
  if (hasAny(t, ['door 5', 'door five', 'bay 5', 'bay five', 'shutter 5', 'shutter five', 'number 5', 'number five'])) {
    return { action: 'go_bay_5', matchedPhrase: 'Go to door 5!' };
  }
  if (hasAny(t, ['door 6', 'door six', 'bay 6', 'bay six', 'shutter 6', 'shutter six', 'number 6', 'number six'])) {
    return { action: 'go_bay_6', matchedPhrase: 'Go to door 6!' };
  }

  // 6. Go inside the Fire Station to meet the Firefighter!
  if (
    hasAny(t, [
      'fire station',
      'station',
      'building',
      'firefighter',
      'fireman',
      'meet the',
      'go inside the station',
      'inside the station',
      'enter station',
      'office',
      'door',
    ]) &&
    !hasAny(t, ['truck', 'ambulance'])
  ) {
    return { action: 'enter_station', matchedPhrase: 'Go inside the fire station!' };
  }

  // 7. Specific 3 Fire Truck types & 3 Ambulance types selection
  if (hasAny(t, ['pump truck', 'pumper', 'pump fire'])) {
    return { action: 'select_pump_truck', matchedPhrase: 'See the pump fire truck!' };
  }
  if (hasAny(t, ['water tanker', 'tanker truck', 'tanker']) && !hasAny(t, ['check'])) {
    return { action: 'select_tanker_truck', matchedPhrase: 'See the water tanker truck!' };
  }
  if (hasAny(t, ['ladder truck', 'ladder fire']) && !hasAny(t, ['climb', 'touch'])) {
    return { action: 'select_ladder_truck', matchedPhrase: 'See the ladder fire truck!' };
  }
  if (hasAny(t, ['special ambulance', 'icu ambulance', 'blue ambulance'])) {
    return { action: 'select_special_ambulance', matchedPhrase: 'See the special ambulance!' };
  }
  if (hasAny(t, ['rapid ambulance', 'orange ambulance', 'rescue ambulance'])) {
    return { action: 'select_rapid_ambulance', matchedPhrase: 'See the rapid ambulance!' };
  }
  if (hasAny(t, ['standard ambulance', 'normal ambulance'])) {
    return { action: 'select_standard_ambulance', matchedPhrase: 'See the 119 ambulance!' };
  }

  // 8. General Vehicle & Object Intents
  const mentionsTruck = hasAny(t, [
    'fire truck',
    'firetruck',
    'fire track',
    'fire car',
    'truck',
    'track',
    'red car',
  ]);

  const mentionsAmbulance = hasAny(t, [
    'ambulance',
    'ambulence',
    'evidence',
    'white car',
    'hospital car',
    '119 car',
  ]);

  const mentionsHose = hasAny(t, [
    'hose',
    'hoes',
    'hydrant',
    'water pipe',
    'pipe',
    'yellow',
    'water',
  ]);

  const mentionsLadder = hasAny(t, ['ladder', 'letter', 'latter', 'stairs', 'up high']);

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
    'climb in',
    'board',
  ]);

  const wantsTouch = hasAny(t, [
    'touch',
    'catch',
    'pat',
    'feel',
    'tap',
    'pet',
    'hold',
    'look at',
    'check',
    'see',
  ]);

  // Climb ladder
  if (hasAny(t, ['climb', 'crime', 'go up', 'ride up']) || (mentionsLadder && hasAny(t, ['up', 'high']))) {
    return { action: 'climb_ladder', matchedPhrase: 'Climb the ladder!' };
  }

  if (mentionsLadder && wantsTouch) {
    return { action: 'touch_ladder', matchedPhrase: 'Touch the ladder!' };
  }

  // Spray water
  if (
    hasAny(t, ['spray', 'play water', 'shoot water', 'splash', 'squirt', 'put out fire']) ||
    (hasAny(t, ['water']) && hasAny(t, ['use', 'on', 'shoot', 'spray', 'turn']))
  ) {
    return { action: 'spray_water', matchedPhrase: 'Spray water!' };
  }

  // Water tank
  if (hasAny(t, ['water tank', 'check water', 'tank'])) {
    return { action: 'check_water_tank', matchedPhrase: 'Check the water tank!' };
  }

  // Enter ambulance / fire truck
  if (wantsEnter && mentionsAmbulance) {
    return { action: 'enter_ambulance', matchedPhrase: 'Go inside the ambulance!' };
  }
  if (wantsEnter && mentionsTruck) {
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

  // Touch targets
  if (wantsTouch && mentionsAmbulance) {
    return { action: 'touch_ambulance', matchedPhrase: 'Touch the ambulance!' };
  }
  if (wantsTouch && mentionsHose) {
    return { action: 'touch_hose', matchedPhrase: 'Touch the hose!' };
  }
  if (wantsTouch && mentionsTruck) {
    return { action: 'touch_firetruck', matchedPhrase: 'Touch the fire truck!' };
  }
  if (wantsTouch) {
    if (ctx.zone === 'ambulance') {
      return { action: 'touch_ambulance', matchedPhrase: 'Touch the ambulance!' };
    }
    if (ctx.zone === 'hose') {
      return { action: 'touch_hose', matchedPhrase: 'Touch the hose!' };
    }
    return { action: 'touch_firetruck', matchedPhrase: 'Touch the fire truck!' };
  }

  // Go to targets
  if (mentionsTruck) {
    return { action: 'go_firetruck', matchedPhrase: 'Go to the fire truck!' };
  }
  if (mentionsAmbulance) {
    return { action: 'go_ambulance', matchedPhrase: 'Go to the ambulance!' };
  }
  if (mentionsHose) {
    return { action: 'go_hose', matchedPhrase: 'Walk to the hose!' };
  }

  // Siren / horn
  if (hasAny(t, ['siren', 'silent', 'wee woo', 'we woo'])) {
    return { action: 'turn_on_siren', matchedPhrase: 'Turn on the siren!' };
  }
  if (hasAny(t, ['horn', 'honk', 'hunk', 'beep'])) {
    return { action: 'honk_horn', matchedPhrase: 'Honk the horn!' };
  }

  // Fun actions
  if (hasAny(t, ['helmet', 'hat', 'cap', 'put on'])) {
    return { action: 'wear_helmet', matchedPhrase: 'Put on the helmet!' };
  }
  if (hasAny(t, ['jump', 'hop', 'bounce', 'yay', 'hooray'])) {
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
  if (hasAny(t, ['center', 'middle', 'yard'])) {
    return { action: 'go_center', matchedPhrase: 'Walk to the middle!' };
  }

  return null;
}
