export const FIRE_POSITIONS = [690, 1550, 2470] as const;
export const STREET_END = 2810;
const SPEED = 130;
const REVERSE_SPEED = 100;
const SPRAY_RANGE = 180;

export type RescueCommand = 'start' | 'stop' | 'reverse' | 'spray';
export type RescueState = {
  x: number;
  direction: -1 | 0 | 1;
  cleared: number[];
  spraying: number | null;
  notice: 'moving-spray' | 'out-of-range' | 'fire-out' | 'street-end' | null;
};
export type RescueAction = RescueCommand | 'restart' | 'finish-spray' | { seconds: number };

export const initialRescue: RescueState = { x: 155, direction: 0, cleared: [], spraying: null, notice: null };

const normalizeCommand = (text: string) => text.toLowerCase().replace(/['’]/g, '').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
export function isNegatedRescueCommand(text: string): boolean {
  return /\b(?:dont|do not|not|never|cannot|cant|wont)\b/.test(normalizeCommand(text));
}

export function parseRescueCommand(text: string): RescueCommand | null {
  const phrase = normalizeCommand(text)
    .replace(/\b(?:uh+|um+|okay|ok|please|fucking)\b/g, ' ').replace(/\s+/g, ' ').trim();
  if (!phrase || isNegatedRescueCommand(phrase)) return null;
  // Stop is safe to accept with extra words, repeats, and isolated near-misses.
  if (/\b(?:stop|brake|pull over|wait|hold on)\b/.test(phrase) || /^(?:(?:stap|stahp|top|stock|staff) ?)+$/.test(phrase)) return 'stop';
  if (/\b(?:go back(?:ward|wards)?|back up|reverse|turn around)\b/.test(phrase) || /^(?:back|backwards?)$/.test(phrase)) return 'reverse';
  if (/\b(?:spray|water|put out the fire|use the hose)\b/.test(phrase) || /^(?:watah|wotta|wadder|spray wat[ae]h|what er)$/.test(phrase)) return 'spray';
  if (/^(?:start(?: (?:the )?(?:(?:fire )?(?:truck|engine)|driving|moving))?|go(?: forward| ahead)?|drive(?: (?:the )?(?:fire )?(?:truck|engine))?|move forward|let(?:s| us) go)$/.test(phrase)
    || /\b(?:go for|go in|get in|lets drive|start up|go with) (?:a |the |our )?(?:fire engine|fire truck)\b/.test(phrase)) return 'start';
  return null;
}

export function rescueReducer(s: RescueState, a: RescueAction): RescueState {
  if (a === 'restart') return initialRescue;
  if (a === 'finish-spray' && s.spraying !== null) {
    return { ...s, spraying: null, cleared: [...s.cleared, s.spraying], notice: 'fire-out' };
  }
  if (s.spraying !== null || s.cleared.length === FIRE_POSITIONS.length) return s;
  if (a === 'start' || a === 'reverse' || a === 'stop') {
    const direction = a === 'start' ? 1 : a === 'reverse' ? -1 : 0;
    return { ...s, direction, notice: null };
  }
  if (a === 'spray') {
    if (s.direction) return { ...s, notice: 'moving-spray' };
    const nearby = FIRE_POSITIONS.findIndex((x, i) => !s.cleared.includes(i) && Math.abs(x - s.x) <= SPRAY_RANGE);
    if (nearby < 0) return { ...s, notice: 'out-of-range' };
    return { ...s, spraying: nearby, notice: null };
  }
  if (typeof a === 'object' && s.direction) {
    const x = Math.min(STREET_END, Math.max(145, s.x + s.direction * (s.direction === 1 ? SPEED : REVERSE_SPEED) * a.seconds));
    return x === STREET_END || x === 145
      ? { ...s, x, direction: 0, notice: 'street-end' }
      : { ...s, x };
  }
  return s;
}

// In the cab these phrases dispatch the truck; elsewhere they keep their usual meanings.
export function isRescueLaunchCommand(text: string): boolean {
  const phrase = text.toLowerCase().replace(/['’]/g, '').replace(/[^a-z ]/g, ' ')
    .replace(/\s+/g, ' ').trim().replace(/^please /, '').replace(/ please$/, '');
  if (parseRescueCommand(phrase) === 'start') return true;
  return /^(?:(?:lets go|let us go|lets drive|let us drive|lets roll|go now|drive off|head out|roll out)(?: (?:(?:to|on|for) )?(?:the )?(?:siheung )?street rescue)?|(?:(?:start|launch|begin|open|play|lets start|lets do) )?(?:the )?(?:siheung )?street rescue(?: mission)?|emergency(?: emergency)?)$/.test(phrase);
}
