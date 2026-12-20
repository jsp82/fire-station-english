import { Siren } from 'lucide-react';
import { isRescueLaunchCommand } from './utils/rescueDriving';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PassportModal } from './components/PassportModal';
import { SceneStage } from './components/SceneStage';
import { StreetRescue } from './components/StreetRescue';
import { SceneMenu, StationPicker, StationTalk } from './components/StationPlay';
import { WelcomeOverlay } from './components/WelcomeOverlay';
import {
  AMBULANCE_TYPES,
  CHARACTERS,
  EXPLORER_BADGES,
  FIRE_TRUCK_TYPES,
  getThreeExampleActions,
  getVehicleInfo,
  STATIONS,
} from './data/stations';
import {
  ActionId,
  ActiveEffect,
  AmbulanceType,
  BoyPose,
  CharacterId,
  CourtyardZone,
  FireTruckType,
  GarageBayConfig,
  SceneView,
  ShutterState,
  SpeechLogEntry,
  StationId,
} from './types/game';
import {
  BrowserSpeechRecognition,
  createEnglishRecognizer,
  isSpeechRecognitionSupported,
  playSfx,
  SIREN_DURATION_MS,
  stopSiren,
  speakEnglish,
  stopSpeaking,
} from './utils/audioEngine';
import { parseEnglishCommand } from './utils/commandParser';
import { getVoiceClip } from './data/voiceClips';
import { useStationHistory } from './utils/useStationHistory';

const DEFAULT_BOY_X = 50;
const DEFAULT_BOY_Y = 93;
const SHUTTER_OPEN_DURATION_MS = 3000; // Exactly 3 seconds rolling up!
const TAEBIN_AMBULANCE_AUDIO = `${import.meta.env.BASE_URL}assets/voices/taebin-ambulance.mp3`;
const FIREFIGHTER_WELCOME_AUDIO = `${import.meta.env.BASE_URL}assets/voices/firefighter-welcome.mp3`;

function makeClosedShutters(stationId: StationId): Record<string, ShutterState> {
  const map: Record<string, ShutterState> = {};
  for (const bay of STATIONS[stationId].bays) {
    map[bay.id] = 'closed';
  }
  return map;
}

export function App() {
  const [directRescue] = useState(() => new URLSearchParams(window.location.search).get('play') === 'rescue');
  const [started, setStarted] = useState(directRescue);
  const [mapOpen, setMapOpen] = useState(!directRescue);
  const [arrived, setArrived] = useState(directRescue);
  const [streetRescue, setStreetRescue] = useState(directRescue);
  const [characterId, setCharacterId] = useState<CharacterId>('hyunbin');
  const [stationId, setStationId] = useState<StationId>('siheung');
  const [view, setView] = useState<SceneView>('courtyard');
  const [zone, setZone] = useState<CourtyardZone>('center');

  // Every station starts with ALL shutters CLOSED!
  const [shutterStates, setShutterStates] = useState<Record<string, ShutterState>>(
    () => makeClosedShutters('siheung')
  );
  const [activeBayId, setActiveBayId] = useState<string | null>(null);

  const [boyX, setBoyX] = useState(DEFAULT_BOY_X);
  const [boyY, setBoyY] = useState(DEFAULT_BOY_Y);
  const [boyFacing, setBoyFacing] = useState<'left' | 'right'>('right');
  const [boyPose, setBoyPose] = useState<BoyPose>('idle');
  const [wearingHelmet, setWearingHelmet] = useState(false);

  const [isTalking, setIsTalking] = useState(false);
  const [firefighterTalking, setFirefighterTalking] = useState(false);
  const [firefighterWaving, setFirefighterWaving] = useState(false);
  const [speechSpeaker, setSpeechSpeaker] = useState<'boy' | 'firefighter'>('boy');
  const [speechBubble, setSpeechBubble] = useState('');
  const [kidHeardText, setKidHeardText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const [activeEffect, setActiveEffect] = useState<ActiveEffect | null>(null);

  // Settings
  const [slowSpeech, setSlowSpeech] = useState(false);
  const [showKoreanHint, setShowKoreanHint] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);

  // Progress & Modals
  const [visitedStations, setVisitedStations] = useState<StationId[]>([]);
  const [earnedBadges, setEarnedBadges] = useState<string[]>([]);
  const [badgeToast, setBadgeToast] = useState<string | null>(null);
  const [speechLog, setSpeechLog] = useState<SpeechLogEntry[]>([]);
  const [activeModal, setActiveModal] = useState<
    'passport' | 'phrasebook' | null
  >(null);

  const micSupported = useMemo(() => isSpeechRecognitionSupported(), []);
  const speechRevision = useRef(0);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const poseTimerRef = useRef<number | null>(null);
  const ffWaveTimerRef = useRef<number | null>(null);
  const effectTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const shutterTimersRef = useRef<number[]>([]);

  const clearShutterTimers = useCallback(() => {
    for (const id of shutterTimersRef.current) {
      window.clearTimeout(id);
    }
    shutterTimersRef.current = [];
  }, []);

  // Always keep latest state accessible to speech callbacks
  const stateRef = useRef({
    characterId,
    stationId,
    view,
    zone,
    boyX,
    activeBayId,
    shutterStates,
    slowSpeech,
    sfxEnabled,
  });
  stateRef.current = {
    characterId,
    stationId,
    view,
    zone,
    boyX,
    activeBayId,
    shutterStates,
    slowSpeech,
    sfxEnabled,
  };

  const character = CHARACTERS[characterId];
  const station = STATIONS[stationId];

  const activeBay = useMemo(
    () => station.bays.find((b) => b.id === activeBayId) ?? null,
    [station, activeBayId]
  );

  const activeShutterState: ShutterState | null = activeBay
    ? shutterStates[activeBay.id] ?? 'closed'
    : null;

  const exampleActions = useMemo(
    () =>
      getThreeExampleActions(
        stationId,
        view,
        zone,
        activeBay,
        activeShutterState
      ),
    [stationId, view, zone, activeBay, activeShutterState]
  );

  const addLog = useCallback(
    (speaker: 'kid' | 'boy' | 'firefighter', text: string) => {
      const now = new Date();
      const timestamp = now.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      setSpeechLog((prev) => [
        { id: Date.now() + Math.random(), speaker, text, timestamp },
        ...prev.slice(0, 29),
      ]);
    },
    []
  );

  const unlockBadge = useCallback((badgeId: string) => {
    setEarnedBadges((prev) => {
      if (prev.includes(badgeId)) return prev;
      const badge = EXPLORER_BADGES.find((b) => b.id === badgeId);
      if (badge) {
        setBadgeToast(`${badge.emoji} New Stamp: ${badge.titleEn}!`);
        if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = window.setTimeout(
          () => setBadgeToast(null),
          3200
        );
      }
      return [...prev, badgeId];
    });
  }, []);

  const boySpeak = useCallback(
    (shortBubble: string, spokenEnglish: string, clip?: string) => {
      speechRevision.current += 1;
      setSpeechSpeaker('boy');
      setSpeechBubble(shortBubble);
      addLog('boy', spokenEnglish);
      setFirefighterTalking(false);
      return speakEnglish(spokenEnglish, {
        slow: stateRef.current.slowSpeech,
        pitch: 1.15,
        clip: clip ?? getVoiceClip('boy', spokenEnglish),
        onStart: () => setIsTalking(true),
        onEnd: () => setIsTalking(false),
      });
    },
    [addLog]
  );

  const firefighterSpeak = useCallback(
    (shortBubble: string, spokenEnglish: string, clip?: string) => {
      speechRevision.current += 1;
      setSpeechSpeaker('firefighter');
      setSpeechBubble(shortBubble);
      addLog('firefighter', spokenEnglish);
      setIsTalking(false);
      setFirefighterWaving(true);
      if (ffWaveTimerRef.current) window.clearTimeout(ffWaveTimerRef.current);
      ffWaveTimerRef.current = window.setTimeout(
        () => setFirefighterWaving(false),
        2200
      );
      speakEnglish(spokenEnglish, {
        slow: stateRef.current.slowSpeech,
        pitch: 0.9,
        clip: clip ?? getVoiceClip('firefighter', spokenEnglish),
        onStart: () => setFirefighterTalking(true),
        onEnd: () => setFirefighterTalking(false),
      });
    },
    [addLog]
  );

  const triggerTemporaryPose = useCallback(
    (pose: BoyPose, durationMs = 2000, nextPose: BoyPose = 'idle') => {
      if (poseTimerRef.current) window.clearTimeout(poseTimerRef.current);
      setBoyPose(pose);
      poseTimerRef.current = window.setTimeout(() => {
        setBoyPose(nextPose);
      }, durationMs);
    },
    []
  );

  const triggerEffect = useCallback(
    (effect: ActiveEffect, durationMs = 2600) => {
      if (effectTimerRef.current) window.clearTimeout(effectTimerRef.current);
      setActiveEffect(effect);
      effectTimerRef.current = window.setTimeout(() => {
        setActiveEffect(null);
      }, durationMs);
    },
    []
  );

  /**
   * Opens a bay's rolling shutter smoothly over 3 FULL SECONDS
   * as the character approaches it, revealing the fire truck or ambulance inside!
   */
  const triggerShutterOpening = useCallback(
    (bay: GarageBayConfig, stationForBay: StationId) => {
      const currentState = stateRef.current.shutterStates[bay.id] ?? 'closed';
      const vInfo = getVehicleInfo(bay);

      if (currentState === 'open') {
        boySpeak(
          `${vInfo.nameEn}!`,
          `Look! The ${vInfo.nameEn} is right here! ${vInfo.shortDescEn}`
        );
        return;
      }

      if (currentState === 'opening') {
        return;
      }

      // Start 3-second rolling shutter opening right as the boy arrives nearby (~550ms into walk)
      const startTimer = window.setTimeout(() => {
        if (stateRef.current.stationId !== stationForBay) return;
        setShutterStates((prev) => ({ ...prev, [bay.id]: 'opening' }));
        playSfx('shutter', stateRef.current.sfxEnabled);
        const rollingSpeech = boySpeak(
          'Shutter opening!',
          'Ooh! Look! The shutter is rolling up! What is inside?'
        );
        const rollingRevision = speechRevision.current;

        // Complete opening after exactly 3.0 seconds!
        const finishTimer = window.setTimeout(() => {
          if (stateRef.current.stationId !== stationForBay) return;
          setShutterStates((prev) => ({ ...prev, [bay.id]: 'open' }));
          playSfx('chime', stateRef.current.sfxEnabled);
          unlockBadge('shutter');
          triggerTemporaryPose('jumping', 1200, 'idle');
          // Let the door finish on schedule, but do not interrupt the opening line.
          void rollingSpeech.then(() => {
            if (speechRevision.current !== rollingRevision ||
                stateRef.current.stationId !== stationForBay ||
                stateRef.current.view !== 'courtyard') return;
            if (stateRef.current.characterId === 'taebin' && bay.category === 'ambulance') {
              boySpeak('I can see an ambulance!', 'Look! The shutter is opening. I can see an ambulance!', TAEBIN_AMBULANCE_AUDIO);
            } else {
              boySpeak(
                `Wow! ${vInfo.nameKo}!`,
                `Ta-da! It is a ${vInfo.nameEn}! ${vInfo.shortDescEn}`
              );
            }
          });
        }, SHUTTER_OPEN_DURATION_MS);

        shutterTimersRef.current.push(finishTimer);
      }, 550);

      shutterTimersRef.current.push(startTimer);
    },
    [boySpeak, triggerTemporaryPose, unlockBadge]
  );

  const switchStation = useCallback(
    (targetId: StationId, announce = true) => {
      setStreetRescue(false);
      clearShutterTimers();
      const target = STATIONS[targetId];
      setStationId(targetId);
      setView('courtyard');
      setZone('center');
      setActiveBayId(null);
      setShutterStates(makeClosedShutters(targetId)); // Start with ALL shutters CLOSED!
      setBoyX(DEFAULT_BOY_X);
      setBoyY(DEFAULT_BOY_Y);
      setBoyFacing('right');
      setKidHeardText('');
      setSpeechBubble('');
      setActiveEffect(null);
      triggerTemporaryPose('waving', 1500, 'idle');

      playSfx('bell', stateRef.current.sfxEnabled);

      setVisitedStations((prev) => {
        const next = prev.includes(targetId) ? prev : [...prev, targetId];
        if (next.length >= 5) {
          unlockBadge('traveler');
        }
        return next;
      });

      if (announce) {
        boySpeak(target.welcomeBubble, target.welcomeSpeech);
      }
    },
    [boySpeak, clearShutterTimers, triggerTemporaryPose, unlockBadge]
  );

  const handleSelectCharacter = useCallback(
    (cid: CharacterId) => {
      setCharacterId(cid);
      const nextChar = CHARACTERS[cid];
      if (started) {
        playSfx('pop', stateRef.current.sfxEnabled);
        triggerTemporaryPose('waving', 1300, 'idle');
        boySpeak(
          `Hi! I am ${nextChar.nameEn}!`,
          `Hi! I am ${nextChar.nameEn}! Let us open the fire station shutters together!`
        );
      }
    },
    [boySpeak, started, triggerTemporaryPose]
  );

  const walkBoyToBay = useCallback(
    (bay: GarageBayConfig, targetStationId: StationId) => {
      const currentX = stateRef.current.boyX;
      setBoyFacing(bay.xCenterPercent < currentX ? 'left' : 'right');
      setView('courtyard');
      setZone(bay.category);
      setActiveBayId(bay.id);
      setBoyX(bay.xCenterPercent);
      setBoyY(89);
      playSfx('walk', stateRef.current.sfxEnabled);
      triggerTemporaryPose('walking', 1000, 'idle');
      triggerShutterOpening(bay, targetStationId);
    },
    [triggerShutterOpening, triggerTemporaryPose]
  );

  const handleSelectFireTruckType = useCallback(
    (type: FireTruckType) => {
      const info = FIRE_TRUCK_TYPES[type];
      const curSt = STATIONS[stateRef.current.stationId];
      let targetStId = stateRef.current.stationId;
      let matchingBay = curSt.bays.find(
        (b) => b.category === 'firetruck' && b.vehicleType === type
      );

      if (!matchingBay) {
        targetStId = info.featuredStationId;
        switchStation(targetStId, false);
        matchingBay = STATIONS[targetStId].bays.find(
          (b) => b.category === 'firetruck' && b.vehicleType === type
        );
      }

      if (matchingBay) {
        walkBoyToBay(matchingBay, targetStId);
      }
    },
    [switchStation, walkBoyToBay]
  );

  const handleSelectAmbulanceType = useCallback(
    (type: AmbulanceType) => {
      const info = AMBULANCE_TYPES[type];
      const curSt = STATIONS[stateRef.current.stationId];
      let targetStId = stateRef.current.stationId;
      let matchingBay = curSt.bays.find(
        (b) => b.category === 'ambulance' && b.vehicleType === type
      );

      if (!matchingBay) {
        targetStId = info.featuredStationId;
        switchStation(targetStId, false);
        matchingBay = STATIONS[targetStId].bays.find(
          (b) => b.category === 'ambulance' && b.vehicleType === type
        );
      }

      if (matchingBay) {
        walkBoyToBay(matchingBay, targetStId);
      }
    },
    [switchStation, walkBoyToBay]
  );

  const executeAction = useCallback(
    (action: ActionId) => {
      const curStationId = stateRef.current.stationId;
      const curStation = STATIONS[curStationId];
      const curChar = CHARACTERS[stateRef.current.characterId];
      const curActiveBay =
        curStation.bays.find((b) => b.id === stateRef.current.activeBayId) ?? null;
      const sfxOn = stateRef.current.sfxEnabled;


      // Helper to find next closed bay of a category (or first one if all open)
      const pickBayByCategory = (cat: 'firetruck' | 'ambulance') => {
        const closedOne = curStation.bays.find(
          (b) =>
            b.category === cat &&
            (stateRef.current.shutterStates[b.id] ?? 'closed') === 'closed'
        );
        return (
          closedOne ?? curStation.bays.find((b) => b.category === cat) ?? curStation.bays[0]
        );
      };

      switch (action) {
        case 'switch_siheung':
          switchStation('siheung');
          return;
        case 'switch_mokgam':
          switchStation('mokgam');
          return;
        case 'switch_songdo':
          switchStation('songdo');
          return;
        case 'switch_daegu':
          switchStation('daegu');
          return;
        case 'switch_incheon':
          switchStation('incheon');
          return;

        case 'select_pump_truck':
          handleSelectFireTruckType('pump');
          return;
        case 'select_ladder_truck':
          handleSelectFireTruckType('ladder');
          return;
        case 'select_tanker_truck':
          handleSelectFireTruckType('tanker');
          return;
        case 'select_standard_ambulance':
          handleSelectAmbulanceType('standard');
          return;
        case 'select_special_ambulance':
          handleSelectAmbulanceType('special');
          return;
        case 'select_rapid_ambulance':
          handleSelectAmbulanceType('rapid');
          return;

        case 'go_bay_1':
        case 'go_bay_2':
        case 'go_bay_3':
        case 'go_bay_4':
        case 'go_bay_5':
        case 'go_bay_6': {
          const num = Number(action.replace('go_bay_', ''));
          const bay = curStation.bays[num - 1] ?? curStation.bays[curStation.bays.length - 1];
          walkBoyToBay(bay, curStationId);
          return;
        }

        case 'open_shutter': {
          const targetBay =
            curActiveBay ??
            curStation.bays.find(
              (b) => (stateRef.current.shutterStates[b.id] ?? 'closed') === 'closed'
            ) ??
            curStation.bays[0];
          walkBoyToBay(targetBay, curStationId);
          return;
        }

        case 'close_shutter': {
          clearShutterTimers();
          setShutterStates(makeClosedShutters(curStationId));
          playSfx('shutter', sfxOn);
          boySpeak('Shutters closing!', 'All garage shutters are closing smoothly!');
          return;
        }

        case 'go_firetruck': {
          const bay = pickBayByCategory('firetruck');
          walkBoyToBay(bay, curStationId);
          return;
        }

        case 'go_ambulance': {
          const bay = pickBayByCategory('ambulance');
          walkBoyToBay(bay, curStationId);
          return;
        }

        case 'go_hose':
          setBoyFacing(curStation.hoseXPercent < stateRef.current.boyX ? 'left' : 'right');
          setView('courtyard');
          setZone('hose');
          setActiveBayId(null);
          setBoyX(Math.min(88, Math.max(12, curStation.hoseXPercent + (curStation.hoseXPercent < 50 ? 6 : -6))));
          setBoyY(92);
          playSfx('walk', sfxOn);
          triggerTemporaryPose('walking', 1000, 'idle');
          boySpeak('Yellow fire hose!', 'Here is the yellow fire hose! Say spray water to try it!');
          return;

        case 'go_center':
          setView('courtyard');
          setZone('center');
          setActiveBayId(null);
          setBoyX(DEFAULT_BOY_X);
          setBoyY(DEFAULT_BOY_Y);
          playSfx('walk', sfxOn);
          triggerTemporaryPose('walking', 900, 'idle');
          boySpeak('Ready to explore!', 'Walk near any shutter door to open it!');
          return;

        case 'walk_left':
        case 'walk_right': {
          const delta = action === 'walk_left' ? -15 : 15;
          const nextX = Math.max(10, Math.min(90, stateRef.current.boyX + delta));
          setBoyFacing(action === 'walk_left' ? 'left' : 'right');
          setView('courtyard');
          setBoyX(nextX);
          setBoyY(90);
          playSfx('walk', sfxOn);
          triggerTemporaryPose('walking', 1000, 'idle');

          // Proximity detection: if near any shutter bay, automatically roll it UP over 3 seconds!
          const nearbyBay = curStation.bays.find(
            (b) => Math.abs(nextX - b.xCenterPercent) <= 10
          );
          if (nearbyBay) {
            setActiveBayId(nearbyBay.id);
            setZone(nearbyBay.category);
            triggerShutterOpening(nearbyBay, curStationId);
          } else {
            boySpeak(
              action === 'walk_left' ? 'Walking left!' : 'Walking right!',
              action === 'walk_left'
                ? 'Step, step! Walking to the left!'
                : 'Step, step! Walking to the right!'
            );
          }
          return;
        }

        // Enter Fire Station to meet the Firefighter!
        case 'enter_station':
          playSfx('door', sfxOn);
          setView('inside-station');
          setZone('building');
          setBoyFacing('left');
          setBoyPose('waving');
          setActiveEffect(null);
          unlockBadge('firefighter');
          firefighterSpeak(
            `Welcome, ${curChar.nameEn}!`,
            'Hello, explorer. I am a firefighter. Would you like to try on my helmet?',
            FIREFIGHTER_WELCOME_AUDIO
          );
          return;

        case 'meet_firefighter':
          playSfx('chime', sfxOn);
          triggerTemporaryPose('waving', 1800, 'idle');
          firefighterSpeak(
            'Hi! Nice to meet you!',
            `Hi ${curChar.nameEn}! You speak awesome English! Want to do a high five?`
          );
          return;

        case 'high_five':
          playSfx('chime', sfxOn);
          triggerTemporaryPose('jumping', 1600, 'idle');
          triggerEffect({ type: 'highfive', label: 'HIGH FIVE!' }, 2400);
          firefighterSpeak(
            'High five! Awesome!',
            `Slap! High five, ${curChar.nameEn}! You are a brave junior firefighter!`
          );
          return;

        case 'thank_firefighter':
          playSfx('chime', sfxOn);
          triggerTemporaryPose('waving', 1800, 'idle');
          firefighterSpeak(
            'You are welcome!',
            `Thank you, ${curChar.nameEn}! Come visit our fire station anytime!`
          );
          return;

        case 'touch_firetruck': {
          const bay =
            curActiveBay?.category === 'firetruck'
              ? curActiveBay
              : pickBayByCategory('firetruck');
          const vInfo = getVehicleInfo(bay);
          setView('courtyard');
          setActiveBayId(bay.id);
          setBoyX(bay.xCenterPercent);
          setBoyY(89);
          setShutterStates((prev) => ({ ...prev, [bay.id]: 'open' }));
          playSfx('chime', sfxOn);
          triggerTemporaryPose('touching', 1800, 'idle');
          triggerEffect({ type: 'sparkle', label: 'SHINY TRUCK!' }, 2200);
          unlockBadge('toucher');
          boySpeak('So shiny and big!', `Pat, pat! The ${vInfo.nameEn} is smooth and strong!`);
          return;
        }

        case 'touch_ladder': {
          playSfx('chime', sfxOn);
          triggerTemporaryPose('touching', 1800, 'idle');
          triggerEffect({ type: 'sparkle', label: 'TALL LADDER!' }, 2200);
          unlockBadge('toucher');
          boySpeak('Super tall ladder!', 'Look at this giant silver ladder! It reaches high buildings!');
          return;
        }

        case 'check_water_tank': {
          playSfx('pop', sfxOn);
          triggerTemporaryPose('touching', 1800, 'idle');
          triggerEffect({ type: 'sparkle', label: 'FULL OF WATER!' }, 2200);
          unlockBadge('toucher');
          boySpeak('Full of cool water!', 'Knock, knock! The big water tank is full of fresh water!');
          return;
        }

        case 'touch_ambulance': {
          const bay =
            curActiveBay?.category === 'ambulance'
              ? curActiveBay
              : pickBayByCategory('ambulance');
          const vInfo = getVehicleInfo(bay);
          setView('courtyard');
          setActiveBayId(bay.id);
          setBoyX(bay.xCenterPercent);
          setBoyY(89);
          setShutterStates((prev) => ({ ...prev, [bay.id]: 'open' }));
          playSfx('chime', sfxOn);
          triggerTemporaryPose('touching', 1800, 'idle');
          triggerEffect({ type: 'sparkle', label: '119 AMBULANCE!' }, 2200);
          unlockBadge('toucher');
          boySpeak('Clean 119 ambulance!', `Pat, pat! This ${vInfo.nameEn} helps people stay safe!`);
          return;
        }

        case 'touch_hose':
          playSfx('pop', sfxOn);
          triggerTemporaryPose('touching', 1800, 'idle');
          triggerEffect({ type: 'sparkle', label: 'STRONG HOSE!' }, 2200);
          unlockBadge('toucher');
          boySpeak('Strong fire hose!', 'The yellow fire hose is strong! Say spray water!');
          return;

        case 'enter_firetruck': {
          const bay =
            curActiveBay?.category === 'firetruck'
              ? curActiveBay
              : pickBayByCategory('firetruck');
          const vInfo = getVehicleInfo(bay);
          setActiveBayId(bay.id);
          setShutterStates((prev) => ({ ...prev, [bay.id]: 'open' }));
          playSfx('door', sfxOn);
          setView('inside-firetruck');
          setZone('firetruck');
          setWearingHelmet(true);
          setBoyFacing('right');
          setBoyPose('riding');
          unlockBadge('driver');
          boySpeak(
            'Inside the fire truck!',
            `Yay! I am sitting inside the ${vInfo.nameEn}! Want to turn on the siren or honk the horn?`
          );
          return;
        }

        case 'enter_ambulance': {
          const bay =
            curActiveBay?.category === 'ambulance'
              ? curActiveBay
              : pickBayByCategory('ambulance');
          const vInfo = getVehicleInfo(bay);
          setActiveBayId(bay.id);
          setShutterStates((prev) => ({ ...prev, [bay.id]: 'open' }));
          playSfx('door', sfxOn);
          setView('inside-ambulance');
          setZone('ambulance');
          setBoyFacing('left');
          setBoyPose('idle');
          unlockBadge('medic');
          boySpeak(
            'Inside the ambulance!',
            `Welcome inside the ${vInfo.nameEn}! Look at the first aid kit and the heart monitor!`
          );
          return;
        }

        case 'exit_vehicle':
          stopSiren();
          playSfx('door', sfxOn);
          setView('courtyard');
          setZone('center');
          setBoyY(DEFAULT_BOY_Y);
          setBoyPose('idle');
          setActiveEffect(null);
          boySpeak('Back outside!', 'Hop! I am back in front of the fire station shutters!');
          return;

        case 'turn_on_siren':
          playSfx('siren', sfxOn);
          triggerEffect({ type: 'siren' }, SIREN_DURATION_MS);
          unlockBadge('siren');
          boySpeak('Wee-woo! Siren on!', 'Wee-woo! Wee-woo! The siren lights are flashing!');
          return;

        case 'honk_horn':
          playSfx('horn', sfxOn);
          triggerEffect({ type: 'horn' }, 2200);
          boySpeak('Beep, beep! Honk!', 'Beep, beep! Honk, honk! The horn is loud!');
          return;

        case 'drive_truck':
          playSfx('horn', sfxOn);
          setWearingHelmet(true);
          triggerEffect({ type: 'sparkle', label: 'VROOM!' }, 2200);
          boySpeak('Vroom! Let us drive!', 'Vroom, vroom! Hands on the big steering wheel!');
          return;

        case 'use_radio':
          playSfx('radio', sfxOn);
          triggerEffect({ type: 'radio' }, 2400);
          boySpeak('119! Over and out!', 'Hello 119 fire station! Everything is safe today! Over and out!');
          return;

        case 'spray_water':
          if (stateRef.current.view !== 'courtyard' && stateRef.current.view !== 'inside-firetruck') {
            setView('courtyard');
          }
          setWearingHelmet(true);
          playSfx('water', sfxOn);
          triggerTemporaryPose('spraying', 2600, 'idle');
          triggerEffect({ type: 'water' }, 2600);
          unlockBadge('water');
          boySpeak('Whoosh! Splash!', 'Whoosh! Splash! Great job spraying cool water!');
          return;

        case 'climb_ladder':
          setView('courtyard');
          setWearingHelmet(true);
          playSfx('ladder', sfxOn);
          triggerTemporaryPose('climbing', 3000, 'idle');
          triggerEffect({ type: 'ladder' }, 3000);
          boySpeak('Up so high!', 'Up, up, up! Whoa! I am high on the tall ladder!');
          return;

        case 'touch_first_aid':
          if (stateRef.current.view !== 'inside-ambulance') {
            setView('inside-ambulance');
            setZone('ambulance');
          }
          playSfx('chime', sfxOn);
          triggerTemporaryPose('touching', 2000, 'idle');
          triggerEffect({ type: 'firstaid', label: 'FIRST AID KIT!' }, 2400);
          unlockBadge('toucher');
          unlockBadge('medic');
          boySpeak('Bandages & care!', 'Look at the red first aid kit! Clean bandages help people!');
          return;

        case 'listen_heart':
          if (stateRef.current.view !== 'inside-ambulance') {
            setView('inside-ambulance');
            setZone('ambulance');
          }
          playSfx('heartbeat', sfxOn);
          triggerTemporaryPose('listening', 2600, 'idle');
          triggerEffect({ type: 'heartbeat' }, 2600);
          unlockBadge('medic');
          boySpeak('Thump-thump! Healthy!', 'Thump-thump! Thump-thump! My heart is healthy and strong!');
          return;

        case 'wear_helmet':
          setWearingHelmet((prev) => {
            const next = !prev;
            playSfx('chime', sfxOn);
            if (stateRef.current.view === 'inside-station' && next) {
              firefighterSpeak(
                'Cool 119 helmet!',
                `Here is your shiny red 119 helmet, ${curChar.nameEn}! You look awesome!`
              );
            } else {
              boySpeak(
                next ? 'Red 119 helmet!' : 'Helmet off!',
                next
                  ? 'Look at my shiny red 119 helmet! I am a junior firefighter!'
                  : 'I took off my helmet!'
              );
            }
            return next;
          });
          return;

        case 'jump':
          playSfx('jump', sfxOn);
          triggerTemporaryPose('jumping', 1400, 'idle');
          boySpeak('Boing! Hooray!', 'Boing! Hooray! Visiting the fire station is fun!');
          return;

        case 'say_hello':
          playSfx('chime', sfxOn);
          triggerTemporaryPose('waving', 1800, 'idle');
          boySpeak('Hello, 119!', 'Hello, firefighter friends! Thank you for keeping us safe!');
          return;
      }
    },
    [
      boySpeak,
      clearShutterTimers,
      firefighterSpeak,
      handleSelectAmbulanceType,
      handleSelectFireTruckType,
      switchStation,
      triggerEffect,
      triggerShutterOpening,
      triggerTemporaryPose,
      unlockBadge,
      walkBoyToBay,
    ]
  );

  const launchStreetRescue = useCallback(() => {
    speechRevision.current += 1;
    stopSpeaking();
    stopSiren();
    const stationMic = recognitionRef.current;
    recognitionRef.current = null;
    stationMic?.abort();
    setIsListening(false);
    setIsTalking(false);
    setFirefighterTalking(false);
    setStreetRescue(true);
  }, []);

  // Process any spoken (or fallback typed) English utterance
  const handleEnglishInput = useCallback(
    (rawText: string) => {
      const cleaned = rawText.trim();
      if (!cleaned) return;

      setKidHeardText(cleaned);
      addLog('kid', cleaned);

      const parsed = parseEnglishCommand(cleaned, {
        stationId: stateRef.current.stationId,
        view: stateRef.current.view,
        zone: stateRef.current.zone,
      });

      if (stateRef.current.view === 'inside-firetruck' &&
          (isRescueLaunchCommand(cleaned) || parsed?.action === 'drive_truck')) {
        launchStreetRescue();
        return;
      }

      if (parsed) {
        playSfx('pop', stateRef.current.sfxEnabled);
        executeAction(parsed.action);
      } else {
        const curSt = STATIONS[stateRef.current.stationId];
        const curBay =
          curSt.bays.find((b) => b.id === stateRef.current.activeBayId) ?? null;
        const curShutter = curBay
          ? stateRef.current.shutterStates[curBay.id] ?? 'closed'
          : null;
        const currentExamples = getThreeExampleActions(
          stateRef.current.stationId,
          stateRef.current.view,
          stateRef.current.zone,
          curBay,
          curShutter
        );
        const firstTip = currentExamples[0];
        boySpeak(
          `Try: "${firstTip.english}"`,
          `Nice try! Say "${firstTip.english}" and watch me move!`
        );
      }
    },
    [addLog, boySpeak, executeAction, launchStreetRescue]
  );

  // Start / Stop Web Speech Recognition (English)
  const toggleListening = useCallback(() => {
    setMicError(null);

    if (recognitionRef.current) {
      if (isListening) recognitionRef.current.stop();
      else {
        const pending = recognitionRef.current;
        recognitionRef.current = null;
        pending.abort();
      }
      return;
    }

    if (!micSupported) {
      setMicError(
        'This browser can’t listen here. Try Chrome or Edge, or tap Type instead.'
      );
      boySpeak(
        'Try typing below!',
        'Please use Chrome or Edge for the microphone, or type your English sentence below!'
      );
      return;
    }

    speechRevision.current += 1;
    stopSpeaking();
    setIsTalking(false);
    setFirefighterTalking(false);

    const recognizer = createEnglishRecognizer();
    if (!recognizer) return;
    recognitionRef.current = recognizer;

    let finalTranscript = '';

    recognizer.onstart = () => {
      if (recognitionRef.current !== recognizer) return;
      setIsListening(true);
      setKidHeardText('');
      playSfx('pop', stateRef.current.sfxEnabled);
    };

    recognizer.onresult = (event) => {
      if (recognitionRef.current !== recognizer) return;
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) {
          finalTranscript += ` ${chunk}`;
        } else {
          interim += chunk;
        }
      }
      setKidHeardText((finalTranscript || interim).trim());
    };

    recognizer.onerror = (event) => {
      if (recognitionRef.current !== recognizer) return;
      setIsListening(false);
      if (event.error === 'not-allowed') {
        setMicError('Microphone permission was blocked. Please allow mic access.');
      } else if (event.error === 'no-speech') {
        setMicError('No voice heard! Tap the mic and speak clearly in English.');
        boySpeak('Try speaking again!', 'I did not hear you! Tap the microphone and try again!');
      } else {
        setMicError(`Voice error: ${event.error}. Try tapping the mic again!`);
      }
    };

    recognizer.onend = () => {
      if (recognitionRef.current !== recognizer) return;
      recognitionRef.current = null;
      setIsListening(false);
      const result = finalTranscript.trim();
      if (result) {
        handleEnglishInput(result);
      }
    };

    try {
      recognizer.start();
    } catch {
      recognitionRef.current = null;
      setIsListening(false);
      setMicError('Could not start microphone. Please try again.');
    }
  }, [boySpeak, handleEnglishInput, isListening, micSupported]);

  // Spacebar shortcut for microphone
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!started || mapOpen || activeModal || streetRescue || e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable || target.closest('input, textarea, button, summary, a'))
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        toggleListening();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [started, mapOpen, activeModal, streetRescue, toggleListening]);

  // Cleanup timers & speech on unmount
  useEffect(() => {
    return () => {
      speechRevision.current += 1;
      stopSpeaking();
      recognitionRef.current?.abort();
      clearShutterTimers();
      if (poseTimerRef.current) window.clearTimeout(poseTimerRef.current);
      if (ffWaveTimerRef.current) window.clearTimeout(ffWaveTimerRef.current);
      if (effectTimerRef.current) window.clearTimeout(effectTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [clearShutterTimers]);

  // Tapping a shutter bay encourages speaking English to walk near it & open it!
  const handleBayTap = useCallback(
    (bay: GarageBayConfig) => {
      playSfx('pop', stateRef.current.sfxEnabled);
      const state = stateRef.current.shutterStates[bay.id] ?? 'closed';
      const prompt =
        state === 'closed'
          ? `Go to door ${bay.bayNumber}!`
          : bay.category === 'firetruck'
            ? 'Get in the fire truck!'
            : 'Go inside the ambulance!';
      boySpeak(
        `Say: "${prompt}"`,
        `Tap the microphone and say: "${prompt}"`
      );
    },
    [boySpeak]
  );

  const handleLobbyTap = useCallback(() => {
    playSfx('pop', stateRef.current.sfxEnabled);
    boySpeak(
      'Say: "Go inside!"',
      'Want to meet the firefighter? Say: "Go inside the fire station!"'
    );
  }, [boySpeak]);

  const handleHoseTap = useCallback(() => {
    playSfx('pop', stateRef.current.sfxEnabled);
    boySpeak('Say: "Spray water!"', 'Say "Walk to the hose!" or "Spray water!"');
  }, [boySpeak]);

  const handleListenExample = useCallback((phrase: string) => {
    playSfx('pop', stateRef.current.sfxEnabled);
    speechRevision.current += 1;
    speakEnglish(phrase, {
      clip: getVoiceClip('coach', phrase),
      slow: true,
      pitch: 1.12,
      onStart: () => setIsTalking(true),
      onEnd: () => setIsTalking(false),
    });
  }, []);

  const handleRescueSpray = useCallback(() => playSfx('water', stateRef.current.sfxEnabled), []);
  const handleRescueClear = useCallback(() => playSfx('chime', stateRef.current.sfxEnabled), []);
  const handleRescueExit = useCallback(() => { setStreetRescue(false); stopSpeaking(); }, []);

  const handleStartAdventure = (id: CharacterId) => {
    setCharacterId(id);
    setStarted(true);
    setMapOpen(true);
  };

  const openStationPicker = () => {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    recognition?.abort();
    setIsListening(false);
    setMicError(null);
    speechRevision.current += 1;
    stopSpeaking();
    stopSiren();
    setIsTalking(false);
    setFirefighterTalking(false);
    setMapOpen(true);
  };

  const routeKey = !started ? 'opening' : mapOpen ? 'map'
    : streetRescue ? (view === 'inside-firetruck' ? `rescue:${stationId}` : 'rescue:quick')
    : `station:${stationId}:${view}${view === 'inside-firetruck' || view === 'inside-ambulance' ? `:${activeBayId}` : ''}`;
  const journey = {
    started, arrived, mapOpen, streetRescue, characterId, stationId, view,
    zone, boyX, boyY, boyFacing, wearingHelmet, activeBayId, shutterStates,
  };
  const backInGame = useStationHistory(routeKey, journey, saved => {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    recognition?.abort();
    speechRevision.current += 1;
    stopSpeaking();
    stopSiren();
    clearShutterTimers();
    if (poseTimerRef.current) window.clearTimeout(poseTimerRef.current);
    if (ffWaveTimerRef.current) window.clearTimeout(ffWaveTimerRef.current);
    if (effectTimerRef.current) window.clearTimeout(effectTimerRef.current);
    setIsListening(false);
    setMicError(null);
    setIsTalking(false);
    setFirefighterTalking(false);
    setFirefighterWaving(false);
    setActiveEffect(null);
    setSpeechBubble('');
    setKidHeardText('');
    setActiveModal(null);
    setBoyPose('idle');
    setStarted(saved.started);
    setArrived(saved.arrived);
    setMapOpen(saved.mapOpen);
    setStreetRescue(saved.streetRescue);
    setCharacterId(saved.characterId);
    setStationId(saved.stationId);
    setView(saved.view);
    setZone(saved.zone);
    setBoyX(saved.boyX);
    setBoyY(saved.boyY);
    setBoyFacing(saved.boyFacing);
    setWearingHelmet(saved.wearingHelmet);
    setActiveBayId(saved.activeBayId);
    // An interrupted shutter animation restores to its completed position.
    setShutterStates(Object.fromEntries(Object.entries(saved.shutterStates)
      .map(([id, state]) => [id, state === 'opening' ? 'open' : state])));
    if (saved.arrived) setVisitedStations(previous => (
      previous.includes(saved.stationId) ? previous : [...previous, saved.stationId]
    ));
  });

  const returnFromMap = () => {
    if (!backInGame('map', previous => previous.startsWith('station:'))) setMapOpen(false);
  };

  const chooseStation = (id: StationId) => {
    if (arrived && id === stationId) {
      returnFromMap();
      return;
    }
    switchStation(id, false);
    setArrived(true);
    setMapOpen(false);
  };

  let talkActions: ReturnType<typeof getThreeExampleActions> | [typeof exampleActions[number]] = exampleActions;
  if (view === 'courtyard' && activeBay && activeShutterState === 'open') {
    const step = exampleActions.findIndex(action => action.id === (activeBay.category === 'firetruck' ? 'enter_firetruck' : 'enter_ambulance'));
    if (step === 1) talkActions = [exampleActions[1], exampleActions[0], exampleActions[2]];
  } else if (view === 'inside-firetruck') {
    talkActions = [{ id: 'drive_truck', english: 'Drive!', korean: '출동해요!', emoji: '🚒', accent: 'red' }, exampleActions[0], exampleActions[1]];
  }

  return (
    <div className="app-shell fs-flow">
      {!started && <WelcomeOverlay onStart={handleStartAdventure} onRescue={() => {
        setStarted(true);
        setArrived(true);
        setMapOpen(false);
        launchStreetRescue();
      }} />}
      {started && mapOpen && (
        <StationPicker
          current={arrived ? stationId : null}
          visited={visitedStations}
          onChoose={chooseStation}
          onBack={arrived ? returnFromMap : undefined}
        />
      )}

      {arrived && <div hidden={mapOpen}>
        <SceneMenu
          stationName={streetRescue ? '시흥 출동' : station.nameKo}
          characterId={characterId}
          slow={slowSpeech}
          korean={showKoreanHint}
          sfx={sfxEnabled}
          badges={`${earnedBadges.length}/${EXPLORER_BADGES.length}`}
          onMap={streetRescue ? undefined : openStationPicker}
          onCharacter={handleSelectCharacter}
          onSlow={() => setSlowSpeech(s => !s)}
          onKorean={() => setShowKoreanHint(k => !k)}
          onSfx={() => {
            if (sfxEnabled) stopSiren();
            setSfxEnabled(!sfxEnabled);
          }}
          onPassport={() => setActiveModal('passport')}
          onPhrases={() => setActiveModal('phrasebook')}
          onTruck={handleSelectFireTruckType}
          onAmbulance={handleSelectAmbulanceType}
        />

        {badgeToast && <div className="badge-toast">{badgeToast}</div>}

        <main className={`fs-game-frame ${!streetRescue && view === 'courtyard' ? 'fs-courtyard' : ''}`}>
        {streetRescue ? (
          <StreetRescue exitLabel={routeKey === 'rescue:quick' ? 'Main menu' : 'Back to truck'} onExit={() => {
            if (backInGame(routeKey, previous => previous === 'opening' || previous.startsWith('station:'))) return;
            if (routeKey !== 'rescue:quick') { handleRescueExit(); return; }
            if (directRescue) {
              const url = new URL(window.location.href);
              url.searchParams.delete('play');
              // A deep link has no local previous screen; clear only its route state.
              window.history.replaceState(null, '', url);
              window.location.replace(url);
              return;
            }
            handleRescueExit();
            setStarted(false);
            setArrived(false);
            setMapOpen(true);
          }} korean={showKoreanHint} sound={sfxEnabled} onSpray={handleRescueSpray} onClear={handleRescueClear} />
        ) : <SceneStage
          station={station}
          character={character}
          view={view}
          shutterStates={shutterStates}
          activeBay={activeBay}
          boyX={boyX}
          boyY={boyY}
          boyFacing={boyFacing}
          boyPose={boyPose}
          wearingHelmet={wearingHelmet}
          isTalking={isTalking}
          firefighterTalking={firefighterTalking}
          firefighterWaving={firefighterWaving}
          speechSpeaker={speechSpeaker}
          speechBubble={speechBubble}
          kidHeardText={kidHeardText}
          isListening={isListening}
          activeEffect={activeEffect}
          showKoreanHint={showKoreanHint}
          onBayTap={handleBayTap}
          onLobbyTap={handleLobbyTap}
          onHoseTap={handleHoseTap}
        >
          {view === 'inside-firetruck' && (
            <button className="street-rescue-launch" type="button" onClick={launchStreetRescue} aria-label="Emergency! Emergency! Start Street Rescue">
              <Siren aria-hidden="true" />
              <span><strong>Emergency!</strong><strong>Emergency!</strong>{showKoreanHint ? <small lang="ko">눌러서 출동</small> : <small>Tap to start</small>}</span>
            </button>
          )}
        </SceneStage>}

        {!streetRescue && <StationTalk
          key={stationId}
          actions={talkActions}
          active={isListening}
          supported={micSupported}
          error={micError}
          korean={showKoreanHint}
          onMic={toggleListening}
          onListen={handleListenExample}
          onType={handleEnglishInput}
        />}
        </main>
      </div>}

      {/* Stamp Book & English Phrase Guide Modal */}
      {activeModal && (
        <PassportModal
          mode={activeModal}
          character={character}
          earnedBadges={earnedBadges}
          speechLog={speechLog}
          showKoreanHint={showKoreanHint}
          onClose={() => setActiveModal(null)}
          onSpeakPhrase={handleListenExample}
        />
      )}
    </div>
  );
}

export default App;
