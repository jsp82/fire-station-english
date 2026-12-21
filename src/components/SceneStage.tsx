import React from 'react';
import { ArrowLeft, Lightbulb, Settings } from 'lucide-react';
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

interface SceneStageProps {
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
  speechSpeaker: 'boy' | 'firefighter';
  speechBubble: string;
  kidHeardText: string;
  isListening: boolean;
  activeEffect: ActiveEffect | null;
  showHintsOpen: boolean;
  onBackToStations: () => void;
  onToggleHints: () => void;
  onOpenSettings: () => void;
  onBayTap: (bay: GarageBayConfig) => void;
  onLobbyTap: () => void;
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
  speechSpeaker,
  speechBubble,
  kidHeardText,
  isListening,
  activeEffect,
  showHintsOpen,
  onBackToStations,
  onToggleHints,
  onOpenSettings,
  onBayTap,
  onLobbyTap,
}) => {
  const bgImage =
    view === 'inside-station'
      ? '/assets/inside-station.jpg'
      : view === 'inside-firetruck'
        ? '/assets/inside-firetruck.jpg'
        : view === 'inside-ambulance'
          ? '/assets/inside-ambulance.jpg'
          : station.courtyardImage;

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

  // Boy position tailored per watercolor scene
  const renderX =
    view === 'inside-firetruck'
      ? 24
      : view === 'inside-ambulance'
        ? 49
        : view === 'inside-station'
          ? 62
          : isLadderHigh
            ? activeBay?.xCenterPercent ?? 21
            : boyX;

  const renderY =
    view === 'inside-firetruck'
      ? 92
      : view === 'inside-ambulance'
        ? 89
        : view === 'inside-station'
          ? 90
          : isLadderHigh
            ? 50
            : boyY;

  const boyScale =
    view === 'inside-firetruck'
      ? 1.25
      : view === 'inside-ambulance'
        ? 1.18
        : view === 'inside-station'
          ? 1.2
          : isLadderHigh
            ? 0.72
            : 0.88;

  return (
    <div className={`scene-stage ${isSirenOn ? 'stage-siren-active' : ''}`}>
      {/* 100% Cohesive Studio Ghibli Watercolor Artwork */}
      <img
        key={bgImage}
        src={bgImage}
        alt={station.nameKo}
        className="scene-bg-image"
        draggable={false}
      />

      {/* Courtyard: Crisp Signboard + Precision-Aligned 3-Second Rolling Shutters + Lobby Door */}
      {view === 'courtyard' && (
        <>
          {/* Station Name Signboard Mounted Inside Painted Blank Signboard */}
          <div
            className="wc-signboard"
            style={{
              left: `${station.signboard.left}%`,
              top: `${station.signboard.top}%`,
              width: `${station.signboard.width}%`,
              height: `${station.signboard.height}%`,
            }}
          >
            <span className="wc-sign-119">119</span>
            <span className="wc-sign-text">{station.nameKo}</span>
          </div>

          {/* Translucent Frosted Rolling Shutters Over Each Painted Garage Bay */}
          {station.bays.map((bay) => {
            const state: ShutterState = shutterStates[bay.id] ?? 'closed';
            const isOpening = state === 'opening';
            const isOpen = state === 'open';
            const vInfo = getVehicleInfo(bay);

            return (
              <button
                key={bay.id}
                type="button"
                className={`wc-shutter-slot state-${state}`}
                style={{
                  left: `${bay.shutterRect.left}%`,
                  top: `${bay.shutterRect.top}%`,
                  width: `${bay.shutterRect.width}%`,
                  height: `${bay.shutterRect.height}%`,
                }}
                onClick={() => onBayTap(bay)}
                aria-label={`${bay.codeKo} ${vInfo.nameKo}`}
              >
                {/* Flashing beacon while opening */}
                {isOpening && (
                  <div className="wc-opening-pill">⬆️ Opening...</div>
                )}

                {/* Vehicle badge after shutter reveals the painted truck/ambulance */}
                {isOpen && (
                  <div className={`wc-vehicle-badge cat-${bay.category}`}>
                    <span>{vInfo.emoji}</span>
                    <strong>{vInfo.nameKo}</strong>
                  </div>
                )}

                {/* Clipped Shutter Opening Viewport */}
                <div className="wc-shutter-viewport">
                  {/* Soft warm emergency glow inside bay when opening/open */}
                  {(isOpening || isOpen) && (
                    <div className="wc-bay-light-glow" />
                  )}

                  {/* Frosted Watercolor Rolling Shutter (3.0s smooth glide up!) */}
                  <div className={`wc-rolling-shutter shutter-${state}`}>
                    <div className="wc-slat" />
                    <div className="wc-slat" />
                    <div className="wc-slat wc-slat-code">
                      <span>{bay.codeKo}</span>
                    </div>
                    <div className="wc-slat wc-slat-windows">
                      <i />
                      <i />
                    </div>
                    <div className="wc-slat" />
                    <div className="wc-shutter-edge" />
                  </div>
                </div>
              </button>
            );
          })}

          {/* Subtle Tappable Fire Station Lobby Door */}
          <button
            type="button"
            className="wc-lobby-hotspot"
            style={{
              left: `${station.lobbyRect.left}%`,
              top: `${station.lobbyRect.top}%`,
              width: `${station.lobbyRect.width}%`,
              height: `${station.lobbyRect.height}%`,
            }}
            onClick={onLobbyTap}
            aria-label="소방관 만나기"
          >
            <span className="wc-lobby-chip">🧑‍🚒</span>
          </button>
        </>
      )}

      {/* Minimal Floating Top-Left Back Button */}
      <button
        type="button"
        className="stage-back-pill"
        onClick={onBackToStations}
      >
        <ArrowLeft size={16} />
        <span>소방서</span>
      </button>

      {/* Minimal Floating Top-Right Controls: Short Speech Pill + Hint + Settings */}
      <div className="stage-top-right">
        {speechBubble && (
          <div
            className={`compact-speech-pill ${
              speechSpeaker === 'firefighter' ? 'speaker-ff' : ''
            } ${isTalking || firefighterTalking ? 'is-speaking' : ''}`}
          >
            <span className="pill-speaker-tag">
              {speechSpeaker === 'firefighter'
                ? '🧑‍🚒 119'
                : `👦 ${character.nameKo}`}
            </span>
            <strong className="pill-short-text">{speechBubble}</strong>
          </div>
        )}

        <button
          type="button"
          className={`stage-round-btn ${showHintsOpen ? 'active' : ''}`}
          onClick={onToggleHints}
          title="영어 예시 3가지 보기"
          aria-label="영어 예시 3가지 보기"
        >
          <Lightbulb size={18} />
        </button>

        <button
          type="button"
          className="stage-round-btn"
          onClick={onOpenSettings}
          title="설정 및 스탬프북"
          aria-label="설정 및 스탬프북"
        >
          <Settings size={18} />
        </button>
      </div>

      {/* Emergency Siren Flashing Lights Overlay */}
      {isSirenOn && (
        <div className="siren-overlay" aria-hidden="true">
          <div className="siren-glow siren-red" />
          <div className="siren-glow siren-blue" />
          <div className="comic-burst burst-siren">🚨 WEE-WOO!</div>
        </div>
      )}

      {isHornOn && (
        <div className="comic-burst burst-horn" aria-hidden="true">
          📯 BEEP! BEEP!
        </div>
      )}

      {activeEffect?.type === 'radio' && (
        <div className="comic-burst burst-radio" aria-hidden="true">
          📻 119 OVER!
        </div>
      )}

      {isSparkling && activeEffect?.label && (
        <div className="comic-burst burst-sparkle" aria-hidden="true">
          ✨ {activeEffect.label}
        </div>
      )}

      {isHeartbeatOn && (
        <div className="heartbeat-overlay" aria-hidden="true">
          <div className="heartbeat-pill">💚 THUMP-THUMP!</div>
        </div>
      )}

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
          <strong className="voice-transcript">
            {kidHeardText || '영어로 말해보세요! (Speak English!)'}
          </strong>
        </div>
      )}
    </div>
  );
};
