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
import { ParamedicCharacter } from './ParamedicCharacter';

interface SceneStageProps {
  station: StationConfig;
  character: CharacterProfile;
  view: SceneView;
  shutterStates: Record<string, ShutterState>;
  emergedBayId: string | null;
  activeBay: GarageBayConfig | null;
  boyX: number;
  boyY: number;
  boyFacing: 'left' | 'right';
  boyPose: BoyPose;
  wearingHelmet: boolean;
  isTalking: boolean;
  firefighterTalking: boolean;
  paramedicTalking: boolean;
  paramedicWaving: boolean;
  speechSpeaker: 'boy' | 'firefighter' | 'paramedic';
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
  onEmergedVehicleTap: (bay: GarageBayConfig) => void;
}

export const SceneStage: React.FC<SceneStageProps> = ({
  station,
  character,
  view,
  shutterStates,
  emergedBayId,
  activeBay,
  boyX,
  boyY,
  boyFacing,
  boyPose,
  wearingHelmet,
  isTalking,
  firefighterTalking,
  paramedicTalking,
  paramedicWaving,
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
  onEmergedVehicleTap,
}) => {
  // 4 distinct vehicle interiors + firefighter/paramedic station interior + 5 watercolor stations!
  const bgImage =
    view === 'inside-station'
      ? '/assets/inside-station.jpg'
      : view === 'inside-ladder-truck'
        ? '/assets/inside-ladder-truck.jpg'
        : view === 'inside-hose-truck'
          ? '/assets/inside-firetruck.jpg'
          : view === 'inside-119-ambulance'
            ? '/assets/inside-ambulance.jpg'
            : view === 'inside-hospital-ambulance'
              ? '/assets/inside-hospital-ambulance.jpg'
              : station.courtyardImage;

  const isInsideTruck =
    view === 'inside-ladder-truck' || view === 'inside-hose-truck';
  const isInsideAmb =
    view === 'inside-119-ambulance' || view === 'inside-hospital-ambulance';

  const emergedBay = emergedBayId
    ? station.bays.find((b) => b.id === emergedBayId) ?? null
    : null;
  const emergedInfo = emergedBay ? getVehicleInfo(emergedBay) : null;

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

  const renderX = isInsideTruck
    ? 23
    : isInsideAmb
      ? 49
      : view === 'inside-station'
        ? 69
        : isLadderHigh
          ? activeBay?.xCenterPercent ?? 21
          : boyX;

  const renderY = isInsideTruck
    ? 92
    : isInsideAmb
      ? 89
      : view === 'inside-station'
        ? 91
        : isLadderHigh
          ? 50
          : boyY;

  const boyScale = isInsideTruck
    ? 1.24
    : isInsideAmb
      ? 1.18
      : view === 'inside-station'
        ? 1.16
        : isLadderHigh
          ? 0.72
          : 0.88;

  const speakerLabel =
    speechSpeaker === 'firefighter'
      ? '🧑‍🚒 소방관'
      : speechSpeaker === 'paramedic'
        ? '🩺 구급대원'
        : `👦 ${character.nameKo}`;

  return (
    <div className={`scene-stage ${isSirenOn ? 'stage-siren-active' : ''}`}>
      {/* 100% Cohesive Studio Ghibli Watercolor Background */}
      <img
        key={bgImage}
        src={bgImage}
        alt={station.nameKo}
        className="scene-bg-image"
        draggable={false}
      />

      {/* ==================== COURTYARD: SIGNBOARD + 3s SHUTTERS + FULL-BODY EMERGING VEHICLE ==================== */}
      {view === 'courtyard' && (
        <>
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

          {station.bays.map((bay) => {
            const state: ShutterState = shutterStates[bay.id] ?? 'closed';
            const isOpening = state === 'opening';
            const isOpen = state === 'open';
            const isEmptied = emergedBayId === bay.id;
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
                {isOpening && (
                  <div className="wc-opening-pill">⬆️ Opening...</div>
                )}

                {isOpen && !isEmptied && (
                  <div className={`wc-vehicle-badge cat-${bay.category}`}>
                    <span>{vInfo.emoji}</span>
                    <strong>{vInfo.nameKo}</strong>
                  </div>
                )}

                <div className="wc-shutter-viewport">
                  {/* Darkened lit empty garage once full-body vehicle pulls out! */}
                  {isEmptied && (
                    <div className="wc-empty-garage">
                      <div className="wc-garage-lamp" />
                    </div>
                  )}

                  {(isOpening || isOpen) && (
                    <div className="wc-bay-light-glow" />
                  )}

                  {/* 3-Second Translucent Frosted Watercolor Shutter */}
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

          {/* FULL-BODY EMERGED VEHICLE ON SUNLIT COURTYARD (Zero Clipping!) */}
          {emergedBay && emergedInfo && (
            <button
              key={emergedBay.id}
              type="button"
              className={`stage-emerged-vehicle cat-${emergedBay.category} type-${emergedBay.vehicleType}`}
              onClick={() => onEmergedVehicleTap(emergedBay)}
              aria-label={`${emergedInfo.nameKo} 타보기`}
            >
              <div className="ev-ground-shadow" />
              <div className="ev-headlight-beam" />
              <img
                src={emergedInfo.spriteSrc}
                alt={emergedInfo.nameKo}
                className="ev-sprite-img"
                draggable={false}
              />
              <div className="ev-siren-red" />
              <div className="ev-siren-blue" />
              <span className="ev-name-pill">
                {emergedInfo.emoji} {emergedInfo.nameKo}
              </span>
            </button>
          )}

          {/* Fire Station Lobby Door */}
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
            aria-label="소방관과 구급대원 만나기"
          >
            <span className="wc-lobby-chip">🧑‍🚒</span>
          </button>
        </>
      )}

      {/* ==================== INSIDE FIRE STATION: FIREFIGHTER + PARAMEDIC (Req #3) ==================== */}
      {view === 'inside-station' && (
        <>
          <div className="station-role-tag ff-role-tag">
            🧑‍🚒 소방관 · Firefighter
          </div>
          <div className="station-paramedic-pos">
            <div className="station-role-tag pm-role-tag">
              🩺 구급대원 · Paramedic
            </div>
            <ParamedicCharacter
              isTalking={paramedicTalking}
              isWaving={paramedicWaving}
            />
          </div>
        </>
      )}

      {/* ==================== 4 DISTINCT VEHICLE INTERIORS (Req #2) ==================== */}
      {view === 'inside-ladder-truck' && (
        <div className="interior-hud-badge hud-ladder">
          ⬆️ 사다리 소방차 실내 · Ladder Control
        </div>
      )}
      {view === 'inside-hose-truck' && (
        <div className="interior-hud-badge hud-hose">
          🚒 소방호스 소방차 실내 · Water Pump
        </div>
      )}
      {view === 'inside-119-ambulance' && (
        <div className="interior-hud-badge hud-amb119">
          🚑 119 앰뷸런스 실내 · 119 First Aid
        </div>
      )}
      {view === 'inside-hospital-ambulance' && (
        <div className="interior-hud-badge hud-hospital">
          🏥 병원용 앰뷸런스 실내 · Hospital Care
        </div>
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

      {/* Minimal Floating Top-Right Controls */}
      <div className="stage-top-right">
        {speechBubble && (
          <div
            className={`compact-speech-pill speaker-${speechSpeaker} ${
              isTalking || firefighterTalking || paramedicTalking
                ? 'is-speaking'
                : ''
            }`}
          >
            <span className="pill-speaker-tag">{speakerLabel}</span>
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

      {/* Special Effects Overlays */}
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

      {/* Articulated Twin Boy Character (장현빈 or 장태빈) */}
      <div
        className="boy-positioner"
        style={{
          left: `${renderX}%`,
          top: `${renderY}%`,
        }}
      >
        <BoyCharacter
          character={character}
          pose={isInsideTruck ? 'riding' : boyPose}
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
