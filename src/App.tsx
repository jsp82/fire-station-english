import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award, Keyboard, Mic, MicOff, Send, Volume2, VolumeX, X } from 'lucide-react';
import { CharacterSelectScreen } from './components/CharacterSelectScreen';
import { PassportModal } from './components/PassportModal';
import { SceneStage } from './components/SceneStage';
import { StationSelectScreen } from './components/StationSelectScreen';
import {
  AMBULANCE_TYPES,
  CHARACTER_ORDER,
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
  AppScreen,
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
  speakEnglish,
  stopSpeaking,
} from './utils/audioEngine';
import { parseEnglishCommand } from './utils/commandParser';

const SHUTTER_OPEN_DURATION_MS = 3000; // 3 seconds smooth shutter roll-up

function makeClosedShutters(stationId: StationId): Record<string, ShutterState> {
  const map: Record<string, ShutterState> = {};
  for (const bay of STATIONS[stationId].bays) {
    map[bay.id] = 'closed';
  }
  return map;
}

export function App() {
  const [screen, setScreen] = useState<AppScreen>('character');
  const [characterId, setCharacterId] = useState<CharacterId>('hyunbin');
  const [stationId, setStationId] = useState<StationId>('siheung');
  const [view, setView] = useState<SceneView>('courtyard');
  const [zone, setZone] = useState<CourtyardZone>('center');

  const [shutterStates, setShutterStates] = useState<Record<string, ShutterState>>(
    () => makeClosedShutters('siheung')
  );
  const [activeBayId, setActiveBayId] = useState<string | null>(null);
  const [emergedBayId, setEmergedBayId] = useState<string | null>(null);

  const [boyX, setBoyX] = useState(STATIONS.siheung.boyStartX);
  const [boyY, setBoyY] = useState(STATIONS.siheung.boyGroundY);
  const [boyFacing, setBoyFacing] = useState<'left' | 'right'>('right');
  const [boyPose, setBoyPose] = useState<BoyPose>('idle');
  const [wearingHelmet, setWearingHelmet] = useState(false);

  const [isTalking, setIsTalking] = useState(false);
  const [firefighterTalking, setFirefighterTalking] = useState(false);
  const [paramedicTalking, setParamedicTalking] = useState(false);
  const [paramedicWaving, setParamedicWaving] = useState(false);
  const [speechSpeaker, setSpeechSpeaker] = useState<
    'boy' | 'firefighter' | 'paramedic'
  >('boy');
  const [speechBubble, setSpeechBubble] = useState('Let us explore!');
  const [kidHeardText, setKidHeardText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const [activeEffect, setActiveEffect] = useState<ActiveEffect | null>(null);
  const [showHintsOpen, setShowHintsOpen] = useState(false);
  const [showSettingsOpen, setShowSettingsOpen] = useState(false);
  const [typedInput, setTypedInput] = useState('');

  const [slowSpeech, setSlowSpeech] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);

  const [visitedStations, setVisitedStations] = useState<StationId[]>([]);
  const [earnedBadges, setEarnedBadges] = useState<string[]>([]);
  const [badgeToast, setBadgeToast] = useState<string | null>(null);
  const [speechLog, setSpeechLog] = useState<SpeechLogEntry[]>([]);
  const [activeModal, setActiveModal] = useState<
    'passport' | 'phrasebook' | null
  >(null);

  const micSupported = useMemo(() => isSpeechRecognitionSupported(), []);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const poseTimerRef = useRef<number | null>(null);
  const pmWaveTimerRef = useRef<number | null>(null);
  const effectTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const shutterTimersRef = useRef<number[]>([]);

  const clearShutterTimers = useCallback(() => {
    for (const id of shutterTimersRef.current) {
      window.clearTimeout(id);
    }
    shutterTimersRef.current = [];
  }, []);

  const stateRef = useRef({
    characterId,
    stationId,
    view,
    zone,
    boyX,
    activeBayId,
    emergedBayId,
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
    emergedBayId,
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
    (speaker: 'kid' | 'boy' | 'firefighter' | 'paramedic', text: string) => {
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
        setBadgeToast(`${badge.emoji} ${badge.titleEn}!`);
        if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = window.setTimeout(
          () => setBadgeToast(null),
          2800
        );
      }
      return [...prev, badgeId];
    });
  }, []);

  const boySpeak = useCallback(
    (shortBubble: string, spokenEnglish: string) => {
      setSpeechSpeaker('boy');
      setSpeechBubble(shortBubble);
      addLog('boy', spokenEnglish);
      setFirefighterTalking(false);
      setParamedicTalking(false);
      speakEnglish(spokenEnglish, {
        slow: stateRef.current.slowSpeech,
        pitch: 1.15,
        onStart: () => setIsTalking(true),
        onEnd: () => setIsTalking(false),
      });
    },
    [addLog]
  );

  const firefighterSpeak = useCallback(
    (shortBubble: string, spokenEnglish: string) => {
      setSpeechSpeaker('firefighter');
      setSpeechBubble(shortBubble);
      addLog('firefighter', spokenEnglish);
      setIsTalking(false);
      setParamedicTalking(false);
      speakEnglish(spokenEnglish, {
        slow: stateRef.current.slowSpeech,
        pitch: 0.9,
        onStart: () => setFirefighterTalking(true),
        onEnd: () => setFirefighterTalking(false),
      });
    },
    [addLog]
  );

  const paramedicSpeak = useCallback(
    (shortBubble: string, spokenEnglish: string) => {
      setSpeechSpeaker('paramedic');
      setSpeechBubble(shortBubble);
      addLog('paramedic', spokenEnglish);
      setIsTalking(false);
      setFirefighterTalking(false);
      setParamedicWaving(true);
      if (pmWaveTimerRef.current) window.clearTimeout(pmWaveTimerRef.current);
      pmWaveTimerRef.current = window.setTimeout(
        () => setParamedicWaving(false),
        2400
      );
      speakEnglish(spokenEnglish, {
        slow: stateRef.current.slowSpeech,
        pitch: 1.24,
        onStart: () => setParamedicTalking(true),
        onEnd: () => setParamedicTalking(false),
      });
    },
    [addLog]
  );

  const triggerTemporaryPose = useCallback(
    (pose: BoyPose, durationMs = 1900, nextPose: BoyPose = 'idle') => {
      if (poseTimerRef.current) window.clearTimeout(poseTimerRef.current);
      setBoyPose(pose);
      poseTimerRef.current = window.setTimeout(() => {
        setBoyPose(nextPose);
      }, durationMs);
    },
    []
  );

  const triggerEffect = useCallback(
    (effect: ActiveEffect, durationMs = 2500) => {
      if (effectTimerRef.current) window.clearTimeout(effectTimerRef.current);
      setActiveEffect(effect);
      effectTimerRef.current = window.setTimeout(() => {
        setActiveEffect(null);
      }, durationMs);
    },
    []
  );

  /**
   * 3-Stage Choreography:
   * 1) Boy walks to shutter -> 2) Waves & 3-second shutter rolls up ->
   * 3) Boy steps safely aside & FULL-BODY vehicle drives cleanly out onto courtyard!
   */
  const triggerShutterAndDriveOut = useCallback(
    (bay: GarageBayConfig, stationForBay: StationId) => {
      const currentState = stateRef.current.shutterStates[bay.id] ?? 'closed';
      const vInfo = getVehicleInfo(bay);
      const targetSt = STATIONS[stationForBay];
      const safeWatchX = bay.category === 'firetruck' ? 78 : 22;

      // If shutter is already open, ensure full-body vehicle is out & announce
      if (currentState === 'open') {
        setEmergedBayId(bay.id);
        setBoyFacing(bay.category === 'firetruck' ? 'left' : 'right');
        setBoyX(safeWatchX);
        setBoyY(targetSt.boyGroundY);
        triggerTemporaryPose('waving', 1800, 'idle');
        boySpeak(
          `${vInfo.nameKo}!`,
          `Look! The ${vInfo.nameEn} is right here! ${vInfo.shortDescEn}`
        );
        return;
      }

      if (currentState === 'opening') return;

      // Step 2: Arrived at bay -> start 3-second rolling shutter up!
      const startTimer = window.setTimeout(() => {
        if (stateRef.current.stationId !== stationForBay) return;
        setEmergedBayId(null);
        setShutterStates((prev) => ({ ...prev, [bay.id]: 'opening' }));
        setBoyPose('waving');
        playSfx('shutter', stateRef.current.sfxEnabled);
        boySpeak(
          'Shutter opening!',
          'Ooh! Look! The shutter is rolling up! What is inside?'
        );

        // Boy steps safely aside just before the full-body vehicle rolls out
        const stepAsideTimer = window.setTimeout(() => {
          if (stateRef.current.stationId !== stationForBay) return;
          setBoyFacing(safeWatchX < stateRef.current.boyX ? 'left' : 'right');
          setBoyX(safeWatchX);
          setBoyY(targetSt.boyGroundY);
          triggerTemporaryPose('walking', 850, 'waving');
        }, SHUTTER_OPEN_DURATION_MS - 650);

        // Step 3: After 3 seconds, FULL-BODY fire truck / ambulance drives out onto courtyard!
        const finishTimer = window.setTimeout(() => {
          if (stateRef.current.stationId !== stationForBay) return;
          setShutterStates((prev) => ({ ...prev, [bay.id]: 'open' }));
          setEmergedBayId(bay.id);
          setBoyFacing(bay.category === 'firetruck' ? 'left' : 'right');
          triggerTemporaryPose('waving', 2400, 'idle');
          playSfx('horn', stateRef.current.sfxEnabled);
          unlockBadge('shutter');
          boySpeak(
            `Wow! ${vInfo.nameKo}!`,
            `Ta-da! Here comes the ${vInfo.nameEn}! ${vInfo.shortDescEn}`
          );
        }, SHUTTER_OPEN_DURATION_MS);

        shutterTimersRef.current.push(stepAsideTimer, finishTimer);
      }, 950);

      shutterTimersRef.current.push(startTimer);
    },
    [boySpeak, triggerTemporaryPose, unlockBadge]
  );

  const enterStationPlay = useCallback(
    (targetId: StationId, announce = true) => {
      clearShutterTimers();
      const target = STATIONS[targetId];
      setStationId(targetId);
      setScreen('play');
      setView('courtyard');
      setZone('center');
      setActiveBayId(null);
      setEmergedBayId(null);
      setShutterStates(makeClosedShutters(targetId));
      setBoyX(target.boyStartX);
      setBoyY(target.boyGroundY);
      setBoyFacing('right');
      setKidHeardText('');
      setActiveEffect(null);
      setShowHintsOpen(false);
      setShowSettingsOpen(false);
      triggerTemporaryPose('waving', 1700, 'idle');

      playSfx('bell', stateRef.current.sfxEnabled);

      setVisitedStations((prev) => {
        const next = prev.includes(targetId) ? prev : [...prev, targetId];
        if (next.length >= 5) unlockBadge('traveler');
        return next;
      });

      if (announce) {
        boySpeak(target.welcomeBubble, target.welcomeSpeech);
      }
    },
    [boySpeak, clearShutterTimers, triggerTemporaryPose, unlockBadge]
  );

  const handlePickCharacterOnCover = useCallback((cid: CharacterId) => {
    setCharacterId(cid);
    playSfx('chime', stateRef.current.sfxEnabled);
    const chosen = CHARACTERS[cid];
    speakEnglish(`Hi! I am ${chosen.nameEn}! Choose a fire station!`, {
      slow: stateRef.current.slowSpeech,
      pitch: 1.15,
    });
    setScreen('station');
  }, []);

  const walkBoyToBay = useCallback(
    (bay: GarageBayConfig, targetStationId: StationId) => {
      clearShutterTimers();
      const targetStation = STATIONS[targetStationId];
      const currentX = stateRef.current.boyX;
      setBoyFacing(bay.xCenterPercent < currentX ? 'left' : 'right');
      setView('courtyard');
      setZone(bay.category);
      setActiveBayId(bay.id);
      if (stateRef.current.emergedBayId && stateRef.current.emergedBayId !== bay.id) {
        setEmergedBayId(null);
      }
      setBoyX(bay.xCenterPercent);
      setBoyY(targetStation.boyGroundY - 2);
      playSfx('walk', stateRef.current.sfxEnabled);
      triggerTemporaryPose('walking', 950, 'waving');
      triggerShutterAndDriveOut(bay, targetStationId);
    },
    [clearShutterTimers, triggerShutterAndDriveOut, triggerTemporaryPose]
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
        enterStationPlay(targetStId, false);
        matchingBay = STATIONS[targetStId].bays.find(
          (b) => b.category === 'firetruck' && b.vehicleType === type
        );
      }

      if (matchingBay) walkBoyToBay(matchingBay, targetStId);
    },
    [enterStationPlay, walkBoyToBay]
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
        enterStationPlay(targetStId, false);
        matchingBay = STATIONS[targetStId].bays.find(
          (b) => b.category === 'ambulance' && b.vehicleType === type
        );
      }

      if (matchingBay) walkBoyToBay(matchingBay, targetStId);
    },
    [enterStationPlay, walkBoyToBay]
  );

  const executeAction = useCallback(
    (action: ActionId) => {
      const curStationId = stateRef.current.stationId;
      const curStation = STATIONS[curStationId];
      const curChar = CHARACTERS[stateRef.current.characterId];
      const curActiveBay =
        curStation.bays.find((b) => b.id === stateRef.current.activeBayId) ?? null;
      const sfxOn = stateRef.current.sfxEnabled;

      setShowHintsOpen(false);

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
          enterStationPlay('siheung');
          return;
        case 'switch_mokgam':
          enterStationPlay('mokgam');
          return;
        case 'switch_songdo':
          enterStationPlay('songdo');
          return;
        case 'switch_daegu':
          enterStationPlay('daegu');
          return;
        case 'switch_incheon':
          enterStationPlay('incheon');
          return;

        case 'select_ladder_truck':
          handleSelectFireTruckType('ladder');
          return;
        case 'select_hose_truck':
          handleSelectFireTruckType('hose');
          return;
        case 'select_119_ambulance':
          handleSelectAmbulanceType('amb119');
          return;
        case 'select_hospital_ambulance':
          handleSelectAmbulanceType('hospital');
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
          setEmergedBayId(null);
          setShutterStates(makeClosedShutters(curStationId));
          playSfx('shutter', sfxOn);
          boySpeak('Shutters closing!', 'All garage shutters are closing smoothly!');
          return;
        }

        case 'go_firetruck':
          walkBoyToBay(pickBayByCategory('firetruck'), curStationId);
          return;

        case 'go_ambulance':
          walkBoyToBay(pickBayByCategory('ambulance'), curStationId);
          return;

        case 'go_hose':
          handleSelectFireTruckType('hose');
          return;

        case 'go_center':
          setView('courtyard');
          setZone('center');
          setActiveBayId(null);
          setEmergedBayId(null);
          setBoyX(curStation.boyStartX);
          setBoyY(curStation.boyGroundY);
          playSfx('walk', sfxOn);
          triggerTemporaryPose('walking', 900, 'idle');
          boySpeak('Ready to explore!', 'Walk near any shutter to open it!');
          return;

        case 'walk_left':
        case 'walk_right': {
          const delta = action === 'walk_left' ? -15 : 15;
          const nextX = Math.max(10, Math.min(90, stateRef.current.boyX + delta));
          setBoyFacing(action === 'walk_left' ? 'left' : 'right');
          setView('courtyard');
          setBoyX(nextX);
          setBoyY(curStation.boyGroundY - 2);
          playSfx('walk', sfxOn);
          triggerTemporaryPose('walking', 950, 'idle');

          const nearbyBay = curStation.bays.find(
            (b) => Math.abs(nextX - b.xCenterPercent) <= 10
          );
          if (nearbyBay) {
            setActiveBayId(nearbyBay.id);
            setZone(nearbyBay.category);
            triggerShutterAndDriveOut(nearbyBay, curStationId);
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

        // Inside Fire Station: Firefighter + Paramedic!
        case 'enter_station':
          clearShutterTimers();
          playSfx('door', sfxOn);
          setView('inside-station');
          setZone('building');
          setBoyFacing('left');
          setBoyPose('waving');
          setParamedicWaving(true);
          if (pmWaveTimerRef.current) window.clearTimeout(pmWaveTimerRef.current);
          pmWaveTimerRef.current = window.setTimeout(
            () => setParamedicWaving(false),
            2400
          );
          setActiveEffect(null);
          unlockBadge('firefighter');
          firefighterSpeak(
            `Welcome, ${curChar.nameEn}!`,
            `Hello ${curChar.nameEn}! Welcome inside ${curStation.nameEn}! Meet me, the firefighter, and our kind 119 paramedic!`
          );
          return;

        case 'meet_firefighter':
          playSfx('chime', sfxOn);
          triggerTemporaryPose('waving', 1700, 'idle');
          unlockBadge('firefighter');
          firefighterSpeak(
            'Hi! I am a firefighter!',
            `Hi ${curChar.nameEn}! I drive the big red fire truck and put out fires! Say hello to our paramedic too!`
          );
          return;

        case 'meet_paramedic':
          playSfx('chime', sfxOn);
          triggerTemporaryPose('waving', 1700, 'idle');
          unlockBadge('paramedic');
          paramedicSpeak(
            'Hi! I am a paramedic!',
            `Hello ${curChar.nameEn}! I am a 119 paramedic! I ride the ambulance and help people feel safe and healthy!`
          );
          return;

        case 'high_five':
          playSfx('chime', sfxOn);
          triggerTemporaryPose('jumping', 1500, 'idle');
          triggerEffect({ type: 'highfive', label: 'HIGH FIVE!' }, 2300);
          firefighterSpeak(
            'High five! Awesome!',
            `Slap! High five, ${curChar.nameEn}! You are a brave junior hero!`
          );
          return;

        case 'thank_firefighter':
          playSfx('chime', sfxOn);
          triggerTemporaryPose('waving', 1700, 'idle');
          paramedicSpeak(
            'Thank you! Stay safe!',
            `Thank you, ${curChar.nameEn}! Both of us are happy you visited!`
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
          setEmergedBayId(bay.id);
          setShutterStates((prev) => ({ ...prev, [bay.id]: 'open' }));
          playSfx('chime', sfxOn);
          triggerTemporaryPose('touching', 1700, 'idle');
          triggerEffect({ type: 'sparkle', label: vInfo.nameKo }, 2200);
          boySpeak('So shiny and big!', `Pat, pat! The ${vInfo.nameEn} is smooth and strong!`);
          return;
        }

        case 'touch_ladder':
          playSfx('chime', sfxOn);
          triggerTemporaryPose('touching', 1700, 'idle');
          triggerEffect({ type: 'sparkle', label: 'TALL LADDER!' }, 2200);
          boySpeak('Super tall ladder!', 'Look at this giant silver ladder! It reaches high buildings!');
          return;

        case 'touch_ambulance': {
          const bay =
            curActiveBay?.category === 'ambulance'
              ? curActiveBay
              : pickBayByCategory('ambulance');
          const vInfo = getVehicleInfo(bay);
          setView('courtyard');
          setActiveBayId(bay.id);
          setEmergedBayId(bay.id);
          setShutterStates((prev) => ({ ...prev, [bay.id]: 'open' }));
          playSfx('chime', sfxOn);
          triggerTemporaryPose('touching', 1700, 'idle');
          triggerEffect({ type: 'sparkle', label: vInfo.nameKo }, 2200);
          boySpeak(`${vInfo.nameKo}!`, `Pat, pat! This ${vInfo.nameEn} helps people stay safe!`);
          return;
        }

        case 'touch_hose':
          playSfx('pop', sfxOn);
          triggerTemporaryPose('touching', 1700, 'idle');
          triggerEffect({ type: 'sparkle', label: 'STRONG HOSE!' }, 2200);
          boySpeak('Strong fire hose!', 'The coiled fire hose is strong! Say spray water!');
          return;

        // Enter either Ladder Fire Truck Interior OR Hose Fire Truck Interior!
        case 'enter_firetruck': {
          const bay =
            curActiveBay?.category === 'firetruck'
              ? curActiveBay
              : pickBayByCategory('firetruck');
          const vInfo = getVehicleInfo(bay);
          setActiveBayId(bay.id);
          setShutterStates((prev) => ({ ...prev, [bay.id]: 'open' }));
          playSfx('door', sfxOn);
          setView(vInfo.interiorView);
          setZone('firetruck');
          setWearingHelmet(true);
          setBoyFacing('right');
          setBoyPose('riding');
          unlockBadge('driver');
          boySpeak(
            `Inside ${vInfo.nameKo}!`,
            bay.vehicleType === 'ladder'
              ? 'Yay! I am inside the Ladder Fire Truck! Say raise the ladder or turn on the siren!'
              : 'Yay! I am inside the Hose Fire Truck! Say spray water or turn on the siren!'
          );
          return;
        }

        // Enter either 119 Ambulance Interior OR Hospital Ambulance Interior!
        case 'enter_ambulance': {
          const bay =
            curActiveBay?.category === 'ambulance'
              ? curActiveBay
              : pickBayByCategory('ambulance');
          const vInfo = getVehicleInfo(bay);
          setActiveBayId(bay.id);
          setShutterStates((prev) => ({ ...prev, [bay.id]: 'open' }));
          playSfx('door', sfxOn);
          setView(vInfo.interiorView);
          setZone('ambulance');
          setBoyFacing('left');
          setBoyPose('idle');
          unlockBadge('medic');
          boySpeak(
            `Inside ${vInfo.nameKo}!`,
            bay.vehicleType === 'hospital'
              ? 'Welcome inside the green Hospital Ambulance! Look at the clean hospital bed and heart monitor!'
              : 'Welcome inside the red 119 Ambulance! Look at the 119 first aid kit and stethoscope!'
          );
          return;
        }

        case 'exit_vehicle':
          playSfx('door', sfxOn);
          setView('courtyard');
          setZone('center');
          setBoyY(curStation.boyGroundY);
          setBoyPose('idle');
          setActiveEffect(null);
          boySpeak('Back outside!', 'Hop! I am back outside in front of the fire station!');
          return;

        case 'raise_ladder':
          playSfx('ladder', sfxOn);
          triggerEffect({ type: 'sparkle', label: 'LADDER UP HIGH!' }, 2500);
          boySpeak('Ladder going up!', 'Whirr! The tall silver ladder is going way up into the sky!');
          return;

        case 'check_hospital_bed':
          playSfx('chime', sfxOn);
          triggerTemporaryPose('touching', 1900, 'idle');
          triggerEffect({ type: 'sparkle', label: 'COZY HOSPITAL BED!' }, 2400);
          unlockBadge('medic');
          boySpeak('Soft hospital bed!', 'This soft blue hospital bed keeps patients cozy and safe on the way to the hospital!');
          return;

        case 'turn_on_siren':
          playSfx('siren', sfxOn);
          triggerEffect({ type: 'siren' }, 2800);
          unlockBadge('siren');
          boySpeak('Wee-woo! Siren!', 'Wee-woo! Wee-woo! The siren lights are flashing!');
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
          boySpeak('119! Over!', 'Hello 119 fire station! Everything is safe today! Over and out!');
          return;

        case 'spray_water':
          setWearingHelmet(true);
          playSfx('water', sfxOn);
          triggerTemporaryPose('spraying', 2500, 'idle');
          triggerEffect({ type: 'water' }, 2500);
          unlockBadge('water');
          boySpeak('Whoosh! Splash!', 'Whoosh! Splash! Great job spraying water from the fire hose!');
          return;

        case 'climb_ladder':
          setView('courtyard');
          setWearingHelmet(true);
          playSfx('ladder', sfxOn);
          triggerTemporaryPose('climbing', 2900, 'idle');
          triggerEffect({ type: 'ladder' }, 2900);
          boySpeak('Up so high!', 'Up, up, up! Whoa! I am high on the tall ladder!');
          return;

        case 'touch_first_aid':
          playSfx('chime', sfxOn);
          triggerTemporaryPose('touching', 1900, 'idle');
          triggerEffect({ type: 'firstaid', label: 'FIRST AID KIT!' }, 2400);
          unlockBadge('medic');
          boySpeak('Bandages & care!', 'Look at the first aid kit! Clean bandages help people feel better!');
          return;

        case 'listen_heart':
          playSfx('heartbeat', sfxOn);
          triggerTemporaryPose('listening', 2500, 'idle');
          triggerEffect({ type: 'heartbeat' }, 2500);
          unlockBadge('medic');
          boySpeak('Thump-thump!', 'Thump-thump! Thump-thump! My heart is healthy and strong!');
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
          triggerTemporaryPose('waving', 1700, 'idle');
          boySpeak('Hello, 119!', 'Hello, firefighter and paramedic friends!');
          return;
      }
    },
    [
      boySpeak,
      clearShutterTimers,
      enterStationPlay,
      firefighterSpeak,
      handleSelectAmbulanceType,
      handleSelectFireTruckType,
      paramedicSpeak,
      triggerEffect,
      triggerShutterAndDriveOut,
      triggerTemporaryPose,
      unlockBadge,
      walkBoyToBay,
    ]
  );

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
        setShowHintsOpen(true);
        boySpeak(
          `Try: "${firstTip.english}"`,
          `Nice try! Say "${firstTip.english}" and watch me move!`
        );
      }
    },
    [addLog, boySpeak, executeAction]
  );

  const toggleListening = useCallback(() => {
    setMicError(null);
    setShowHintsOpen(false);
    setShowSettingsOpen(false);

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    if (!micSupported) {
      setMicError('Chrome / Edge 브라우저에서 마이크를 사용할 수 있어요.');
      setShowSettingsOpen(true);
      boySpeak('Check mic settings!', 'Please allow the microphone or use settings to type!');
      return;
    }

    stopSpeaking();
    setIsTalking(false);
    setFirefighterTalking(false);
    setParamedicTalking(false);

    const recognizer = createEnglishRecognizer();
    if (!recognizer) return;
    recognitionRef.current = recognizer;

    let finalTranscript = '';

    recognizer.onstart = () => {
      setIsListening(true);
      setKidHeardText('');
      playSfx('pop', stateRef.current.sfxEnabled);
    };

    recognizer.onresult = (event) => {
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
      setIsListening(false);
      if (event.error === 'not-allowed') {
        setMicError('마이크 권한을 허용해 주세요!');
      } else if (event.error === 'no-speech') {
        setMicError('소리가 들리지 않았어요. 다시 눌러서 말해보세요!');
        boySpeak('Try again!', 'I did not hear you! Tap the mic and try again!');
      } else {
        setMicError('다시 눌러서 영어로 말해보세요!');
      }
    };

    recognizer.onend = () => {
      setIsListening(false);
      const result = finalTranscript.trim();
      if (result) {
        handleEnglishInput(result);
      }
    };

    try {
      recognizer.start();
    } catch {
      setIsListening(false);
    }
  }, [boySpeak, handleEnglishInput, isListening, micSupported]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen !== 'play' || activeModal) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        toggleListening();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, activeModal, toggleListening]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.abort();
      clearShutterTimers();
      if (poseTimerRef.current) window.clearTimeout(poseTimerRef.current);
      if (pmWaveTimerRef.current) window.clearTimeout(pmWaveTimerRef.current);
      if (effectTimerRef.current) window.clearTimeout(effectTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [clearShutterTimers]);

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
      boySpeak(`Say: "${prompt}"`, `Tap the mic and say: "${prompt}"`);
    },
    [boySpeak]
  );

  const handleEmergedVehicleTap = useCallback(
    (bay: GarageBayConfig) => {
      playSfx('pop', stateRef.current.sfxEnabled);
      const vInfo = getVehicleInfo(bay);
      const prompt =
        bay.category === 'firetruck'
          ? `Get in the ${vInfo.nameEn.toLowerCase()}!`
          : `Go inside the ${vInfo.nameEn.toLowerCase()}!`;
      boySpeak(`Say: "${prompt}"`, `Want to go inside? Say: "${prompt}"`);
    },
    [boySpeak]
  );

  const handleLobbyTap = useCallback(() => {
    playSfx('pop', stateRef.current.sfxEnabled);
    boySpeak('Say: "Go inside!"', 'Meet the firefighter and paramedic! Say: "Go inside the fire station!"');
  }, [boySpeak]);

  const handleListenExample = useCallback((phrase: string) => {
    playSfx('pop', stateRef.current.sfxEnabled);
    speakEnglish(phrase, {
      slow: true,
      pitch: 1.12,
      onStart: () => setIsTalking(true),
      onEnd: () => setIsTalking(false),
    });
  }, []);

  const handleTypedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = typedInput.trim();
    if (!cleaned) return;
    setTypedInput('');
    setShowSettingsOpen(false);
    handleEnglishInput(cleaned);
  };

  if (screen === 'character') {
    return <CharacterSelectScreen onSelectCharacter={handlePickCharacterOnCover} />;
  }

  if (screen === 'station') {
    return (
      <StationSelectScreen
        character={character}
        visitedStations={visitedStations}
        onSelectStation={(id) => enterStationPlay(id, true)}
        onBackToCharacter={() => {
          stopSpeaking();
          setScreen('character');
        }}
      />
    );
  }

  return (
    <div className="play-screen-shell">
      {badgeToast && <div className="badge-toast">{badgeToast}</div>}

      <main className="play-stage-container">
        <SceneStage
          station={station}
          character={character}
          view={view}
          shutterStates={shutterStates}
          emergedBayId={emergedBayId}
          activeBay={activeBay}
          boyX={boyX}
          boyY={boyY}
          boyFacing={boyFacing}
          boyPose={boyPose}
          wearingHelmet={wearingHelmet}
          isTalking={isTalking}
          firefighterTalking={firefighterTalking}
          paramedicTalking={paramedicTalking}
          paramedicWaving={paramedicWaving}
          speechSpeaker={speechSpeaker}
          speechBubble={speechBubble}
          kidHeardText={kidHeardText}
          isListening={isListening}
          activeEffect={activeEffect}
          showHintsOpen={showHintsOpen}
          onBackToStations={() => {
            stopSpeaking();
            clearShutterTimers();
            setScreen('station');
          }}
          onToggleHints={() => {
            setShowSettingsOpen(false);
            setShowHintsOpen((v) => !v);
          }}
          onOpenSettings={() => {
            setShowHintsOpen(false);
            setShowSettingsOpen((v) => !v);
          }}
          onBayTap={handleBayTap}
          onLobbyTap={handleLobbyTap}
          onEmergedVehicleTap={handleEmergedVehicleTap}
        />

        {showHintsOpen && (
          <div className="floating-hints-popover" role="dialog" aria-label="3가지 영어 말하기 예시">
            <div className="popover-head">
              <strong>💡 이렇게 영어로 말해보세요!</strong>
              <button
                type="button"
                className="mini-close"
                onClick={() => setShowHintsOpen(false)}
                aria-label="닫기"
              >
                <X size={16} />
              </button>
            </div>
            <div className="hint-items-list">
              {exampleActions.map((item, idx) => (
                <button
                  key={`${item.id}-${idx}`}
                  type="button"
                  className="hint-phrase-row"
                  onClick={() => handleListenExample(item.english)}
                >
                  <span className="hint-emoji">{item.emoji}</span>
                  <span className="hint-texts">
                    <strong>&ldquo;{item.english}&rdquo;</strong>
                    <small>{item.korean}</small>
                  </span>
                  <span className="hint-speaker-icon">
                    <Volume2 size={16} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {showSettingsOpen && (
          <div className="floating-settings-popover" role="dialog" aria-label="설정">
            <div className="popover-head">
              <strong>⚙️ 설정 · 부모님 메뉴</strong>
              <button
                type="button"
                className="mini-close"
                onClick={() => setShowSettingsOpen(false)}
                aria-label="닫기"
              >
                <X size={16} />
              </button>
            </div>

            <div className="settings-section">
              <span className="settings-label">캐릭터 바꾸기</span>
              <div className="settings-row">
                {CHARACTER_ORDER.map((cid) => {
                  const c = CHARACTERS[cid];
                  return (
                    <button
                      key={cid}
                      type="button"
                      className={`settings-chip ${characterId === cid ? 'active' : ''}`}
                      onClick={() => setCharacterId(cid)}
                    >
                      <i style={{ backgroundColor: c.shirtColor }} />
                      {c.nameKo}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="settings-row">
              <button
                type="button"
                className={`settings-chip ${slowSpeech ? 'active' : ''}`}
                onClick={() => setSlowSpeech((s) => !s)}
              >
                {slowSpeech ? '🐢 느린 영어 ON' : '🐇 보통 속도'}
              </button>
              <button
                type="button"
                className="settings-chip"
                onClick={() => setSfxEnabled((s) => !s)}
              >
                {sfxEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                효과음 {sfxEnabled ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                className="settings-chip"
                onClick={() => {
                  setShowSettingsOpen(false);
                  setActiveModal('passport');
                }}
              >
                <Award size={14} />
                스탬프 {earnedBadges.length}/{EXPLORER_BADGES.length}
              </button>
            </div>

            <form className="settings-type-form" onSubmit={handleTypedSubmit}>
              <Keyboard size={15} />
              <input
                type="text"
                value={typedInput}
                onChange={(e) => setTypedInput(e.target.value)}
                placeholder='마이크 없을 때 영어 입력 (예: Go to the fire truck!)'
                aria-label="영어 명령어 직접 입력"
              />
              <button type="submit" aria-label="전송">
                <Send size={15} />
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Bottom Dock: ONLY the Big Voice Microphone Button */}
      <footer className="voice-only-footer">
        <button
          type="button"
          className={`solo-voice-btn ${isListening ? 'listening' : ''}`}
          onClick={toggleListening}
          aria-pressed={isListening}
        >
          {isListening && (
            <>
              <span className="mic-pulse-ring r1" />
              <span className="mic-pulse-ring r2" />
            </>
          )}
          <span className="solo-mic-circle">
            {isListening ? (
              <Mic size={34} />
            ) : micSupported ? (
              <Mic size={34} />
            ) : (
              <MicOff size={32} />
            )}
          </span>
          <span className="solo-voice-labels">
            <strong>{isListening ? '듣고 있어요...' : '영어로 말하기'}</strong>
            <small>{isListening ? 'Speak in English!' : 'Tap & Speak!'}</small>
          </span>
        </button>

        {micError && <div className="solo-mic-error">{micError}</div>}
      </footer>

      {activeModal && (
        <PassportModal
          mode={activeModal}
          character={character}
          earnedBadges={earnedBadges}
          speechLog={speechLog}
          showKoreanHint={true}
          onClose={() => setActiveModal(null)}
          onSpeakPhrase={handleListenExample}
        />
      )}
    </div>
  );
}

export default App;
