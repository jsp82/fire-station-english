import React from 'react';
import {
  ActiveEffect,
  BoyPose,
  CharacterProfile,
  GarageBayConfig,
  SceneView,
  ShutterState,
  StationConfig,
} from '../types/game';
import { getVehicleInfo } from '../data/stations';
import { BoyCharacter } from './BoyCharacter';
import { FireStationInterior } from './FireStationInterior';
import { ShutterStationStage } from './ShutterStationStage';

interface SceneStageProps {
  children?: React.ReactNode;
  station: StationConfig;
  character: CharacterProfile;
  view: SceneView;
  shutterStates: Record<string, ShutterState>;
  activeBay: GarageBayConfig | null;
  boyX: number;
  boyY: number;
  boyFacing: 'left' | 'right';
  boyPose: BoyPose;
  wearingHelmet: boolean;
  isTalking: boolean;
  firefighterTalking: boolean;
  firefighterWaving: boolean;
  speechSpeaker: 'boy' | 'firefighter';
  speechBubble: string;
  kidHeardText: string;
  isListening: boolean;
  activeEffect: ActiveEffect | null;
  showKoreanHint: boolean;
  onBayTap: (bay: GarageBayConfig) => void;
  onLobbyTap: () => void;
  onHoseTap: () => void;
}

export const SceneStage: React.FC<SceneStageProps> = ({
  station,
  character,
  view,
  shutterStates,
  activeBay,
  boyX,
  boyY,
  boyFacing,
  boyPose,
  wearingHelmet,
  isTalking,
  firefighterTalking,
  firefighterWaving,
  speechSpeaker,
  speechBubble,
  kidHeardText,
  isListening,
  activeEffect,
  showKoreanHint,
  onBayTap,
  onLobbyTap,
  onHoseTap,
  children,
}) => {
  const activeVehicleInfo = activeBay ? getVehicleInfo(activeBay) : null;

  const isSirenOn = activeEffect?.type === 'siren';
  const isSprayingWater = activeEffect?.type === 'water';
  const isHornOn = activeEffect?.type === 'horn';
  const isHeartbeatOn = activeEffect?.type === 'heartbeat';
  const isLadderHigh = activeEffect?.type === 'ladder';
  const isHighFive = activeEffect?.type === 'highfive';
  const isSparkling =
    activeEffect?.type === 'sparkle' ||
    activeEffect?.type === 'firstaid' ||
    activeEffect?.type === 'radio' ||
    isHighFive;

  // Boy position tailored per view
  const renderX =
    view === 'inside-firetruck'
      ? 23
      : view === 'inside-ambulance'
        ? 48
        : view === 'inside-station'
          ? 64
          : isLadderHigh
            ? activeBay?.xCenterPercent ?? 24
            : boyX;

  const renderY =
    view === 'inside-firetruck'
      ? 92
      : view === 'inside-ambulance'
        ? 88
        : view === 'inside-station'
          ? 87
          : isLadderHigh
            ? 48
            : boyY;

  const boyScale =
    view === 'inside-firetruck'
      ? 1.32
      : view === 'inside-ambulance'
        ? 1.24
        : view === 'inside-station'
          ? 1.26
          : isLadderHigh
            ? 0.78
            : 0.94;

  const openCount = Object.values(shutterStates).filter((s) => s === 'open').length;

  return (
    <div className={`scene-stage ${isSirenOn ? 'stage-siren-active' : ''}`}>
      {/* Background: Shutter-Centered Station Exterior OR Cozy Firefighter Room OR Vehicle Interior */}
      {view === 'courtyard' ? (
        <ShutterStationStage
          station={station}
          shutterStates={shutterStates}
          activeBayId={activeBay?.id ?? null}
          showKoreanHint={showKoreanHint}
          onBayTap={onBayTap}
          onLobbyTap={onLobbyTap}
          onHoseTap={onHoseTap}
        />
      ) : view === 'inside-station' ? (
        <FireStationInterior
          stationNameKo={station.nameKo}
          stationNameEn={station.nameEn}
          firefighterTalking={firefighterTalking}
          firefighterWaving={firefighterWaving}
          highFiveActive={isHighFive}
        />
      ) : (
        <img
          src={
            view === 'inside-firetruck'
              ? `${import.meta.env.BASE_URL}assets/inside-firetruck.jpg`
              : `${import.meta.env.BASE_URL}assets/inside-ambulance.jpg`
          }
          alt={station.nameEn}
          className="scene-bg-image"
          draggable={false}
        />
      )}

      {/* Compact Top-Left Location Pill */}
      <div className="scene-location-pill">
        <span className="loc-emoji">
          {view === 'inside-station'
            ? '🧑‍🚒'
            : view === 'inside-firetruck'
              ? '🚒'
              : view === 'inside-ambulance'
                ? '🚑'
                : station.badgeEmoji}
        </span>
        <div>
          <div className="loc-en">
            {view === 'inside-station'
              ? `${station.nameKo} · Inside`
              : view === 'inside-firetruck'
                ? `Inside ${activeVehicleInfo?.nameEn ?? 'Fire Truck'}`
                : view === 'inside-ambulance'
                  ? `Inside ${activeVehicleInfo?.nameEn ?? '119 Ambulance'}`
                  : station.nameKo}
          </div>
          {showKoreanHint && (
            <div className="loc-ko">
              {view === 'inside-station'
                ? '소방서 내부 · 소방관님 만나기'
                : view === 'inside-firetruck'
                  ? `${activeVehicleInfo?.nameKo ?? '소방차'} 운전석 안`
                  : view === 'inside-ambulance'
                    ? `${activeVehicleInfo?.nameKo ?? '구급차'} 내부`
                    : `셔터 ${station.bays.length}개 중 ${openCount}개 열림`}
            </div>
          )}
        </div>
      </div>

      {/* Super Short & Compact Speech Pill in Top-Right Sky (never overlaps character or shutters!) */}
      {speechBubble && (
        <div
          className={`compact-speech-pill ${
            speechSpeaker === 'firefighter' ? 'speaker-ff' : ''
          } ${isTalking || firefighterTalking ? 'is-speaking' : ''}`}
        >
          <span className="pill-speaker-tag">
            {speechSpeaker === 'firefighter' ? '🧑‍🚒 119' : `👦 ${character.nameKo}`}
          </span>
          <strong className="pill-short-text">{speechBubble}</strong>
        </div>
      )}

      {/* Emergency Siren Flashing Lights Overlay */}
      {isSirenOn && (
        <div className="siren-overlay" aria-hidden="true">
          <div className="siren-glow siren-red" />
          <div className="siren-glow siren-blue" />
          <div className="comic-burst burst-siren">🚨 WEE-WOO!</div>
        </div>
      )}

      {/* Horn Comic Burst */}
      {isHornOn && (
        <div className="comic-burst burst-horn" aria-hidden="true">
          📯 BEEP! BEEP!
        </div>
      )}

      {/* Radio Wave Burst */}
      {activeEffect?.type === 'radio' && (
        <div className="comic-burst burst-radio" aria-hidden="true">
          📻 119 OVER!
        </div>
      )}

      {/* Sparkle / High-Five Celebration */}
      {isSparkling && activeEffect?.label && (
        <div className="comic-burst burst-sparkle" aria-hidden="true">
          ✨ {activeEffect.label}
        </div>
      )}

      {/* Heartbeat Overlay Inside Ambulance */}
      {isHeartbeatOn && (
        <div className="heartbeat-overlay" aria-hidden="true">
          <div className="heartbeat-pill">💚 THUMP-THUMP!</div>
        </div>
      )}

      {/* Animated Sparkling Water Spray Stream */}
      {isSprayingWater && (
        <div
          className="water-spray-fx"
          style={{
            left: `${Math.min(renderX + 5, 75)}%`,
            top: `${Math.max(renderY - 14, 28)}%`,
          }}
          aria-hidden="true"
        >
          <div className="water-jet" />
          <span className="drop d1">💧</span>
          <span className="drop d2">💦</span>
          <span className="drop d3">💧</span>
          <span className="drop d4">✨</span>
        </div>
      )}

      {/* Inside Fire Truck Feature Labels */}
      {view === 'inside-firetruck' && (
        <>
          <div className="inside-label" style={{ left: '57%', top: '49%' }}>
            🚨 Siren
          </div>
          <div className="inside-label" style={{ left: '34%', top: '46%' }}>
            📯 Horn
          </div>
          <div className="inside-label" style={{ left: '61%', top: '71%' }}>
            📻 119 Radio
          </div>
        </>
      )}

      {/* Inside Ambulance Feature Labels */}
      {view === 'inside-ambulance' && (
        <>
          <div className="inside-label" style={{ left: '13%', top: '23%' }}>
            🩹 First Aid
          </div>
          <div className="inside-label" style={{ left: '31%', top: '38%' }}>
            🩺 Heart Monitor
          </div>
          <div className="inside-label" style={{ left: '78%', top: '56%' }}>
            🛏️ Rescue Bed
          </div>
        </>
      )}

      {/* Twin Boy Character (장현빈 or 장태빈) */}
      <div
        className="boy-positioner"
        style={{
          left: `${renderX}%`,
          top: `${renderY}%`,
        }}
      >
        <BoyCharacter
          character={character}
          pose={view === 'inside-firetruck' ? 'riding' : boyPose}
          facing={view === 'inside-station' ? 'left' : boyFacing}
          wearingHelmet={wearingHelmet}
          isTalking={isTalking}
          scale={boyScale}
        />
      </div>

      {/* Live Kid Voice Recognition Subtitle Overlay */}
      {(isListening || kidHeardText) && (
        <div className={`kid-voice-banner ${isListening ? 'listening' : ''}`}>
          <span className="voice-dot" />
          <span className="voice-label">
            {isListening ? 'Listening...' : 'You said:'}
          </span>
          <strong className="voice-transcript">
            {kidHeardText || 'Speak in English!'}
          </strong>
        </div>
      )}
      {children}
    </div>
  );
};
