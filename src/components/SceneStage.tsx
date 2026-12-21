import React from 'react';
import { ArrowLeft, Lightbulb, Settings } from 'lucide-react';
import {
  ActionId,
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
  walkDurationMs: number;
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
  onCourtyardTap: (xPercent: number) => void;
  onTriggerAction: (action: ActionId) => void;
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
  walkDurationMs,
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
  onCourtyardTap,
  onTriggerAction,
}) => {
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
  const isInsideVehicle = isInsideTruck || isInsideAmb;
  const isHospitalAmb = view === 'inside-hospital-ambulance';

  const emergedBay = emergedBayId
    ? station.bays.find((b) => b.id === emergedBayId) ?? null
    : null;
  const emergedInfo = emergedBay ? getVehicleInfo(emergedBay) : null;

  const isSirenOn = activeEffect?.type === 'siren';
  const isSprayingWater = activeEffect?.type === 'water';
  const isHornOn = activeEffect?.type === 'horn';
  const isHeartbeatOn = activeEffect?.type === 'heartbeat';
  const isLadderHigh = activeEffect?.type === 'ladder';
  const isAnnouncing = activeEffect?.type === 'announce';
  const isDriving = activeEffect?.type === 'driving';
  const isHighFive = activeEffect?.type === 'highfive';
  const isSparkling =
    activeEffect?.type === 'sparkle' ||
    activeEffect?.type === 'firstaid' ||
    activeEffect?.type === 'radio' ||
    isHighFive;

  const camZoom = station.cameraZoom ?? 1.2;
  const camOriginY = station.cameraOriginY ?? 88;

  const renderX =
    view === 'inside-station'
      ? 78
      : isLadderHigh
        ? activeBay?.xCenterPercent ?? 24
        : boyX;

  const renderY =
    view === 'inside-station'
      ? 85
      : isLadderHigh
        ? 52
        : boyY;

  const boyScale =
    view === 'inside-station'
      ? 1.04
      : isLadderHigh
        ? 0.72
        : 0.94;

  const speakerLabel =
    speechSpeaker === 'firefighter'
      ? '🚒 Firefighter (소방관)'
      : speechSpeaker === 'paramedic'
        ? '🩺 Paramedic (구급대원)'
        : `👦 ${character.nameEn} (${character.nameKo})`;

  const handleGroundClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const rawPct = ((e.clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(10, Math.min(90, Math.round(rawPct)));
    onCourtyardTap(clamped);
  };

  // Special 4th vehicle button inside each interior (English primary + Korean in parens)
  const specialInteriorBtn: {
    action: ActionId;
    emoji: string;
    label: string;
    tone: string;
  } =
    view === 'inside-ladder-truck'
      ? { action: 'raise_ladder', emoji: '⬆️', label: 'Ladder (사다리)', tone: 'amber' }
      : view === 'inside-hose-truck'
        ? { action: 'spray_water', emoji: '💦', label: 'Water (물)', tone: 'blue' }
        : view === 'inside-119-ambulance'
          ? { action: 'touch_first_aid', emoji: '🩹', label: 'First Aid (구급상자)', tone: 'rose' }
          : { action: 'listen_heart', emoji: '🩺', label: 'Heart (심장)', tone: 'emerald' };

  return (
    <div
      className={`scene-stage ${isSirenOn ? 'stage-siren-active' : ''} ${
        isDriving ? 'stage-driving-active' : ''
      } ${isHospitalAmb ? 'stage-hospital-theme' : ''}`}
    >
      {/* ==================== COURTYARD: ZOOMED PROMINENT FIRE STATION + ALIGNED SHUTTERS ==================== */}
      {view === 'courtyard' ? (
        <>
          <div
            className="courtyard-camera"
            style={{
              transform: `scale(${camZoom})`,
              transformOrigin: `50% ${camOriginY}%`,
            }}
          >
            <img
              key={bgImage}
              src={bgImage}
              alt={station.nameKo}
              className="scene-bg-image"
              draggable={false}
            />

            {/* Fire Station Signboard: 119 + Korean Station Name perfectly fitted! */}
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
                  aria-label={`Door ${bay.bayNumber} ${vInfo.nameEn}`}
                >
                  {isOpening && (
                    <div className="wc-opening-pill">⬆️ Opening... (열리는 중)</div>
                  )}

                  {isOpen && !isEmptied && (
                    <div className={`wc-vehicle-badge cat-${bay.category}`}>
                      <span>{vInfo.emoji}</span>
                      <strong>
                        {vInfo.nameEn} ({vInfo.nameKo})
                      </strong>
                    </div>
                  )}

                  <div className="wc-shutter-viewport">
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
                        <span>Door {bay.bayNumber} ({bay.codeKo})</span>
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

            {/* Fire Station Lobby Door (Clean Auto-Sized Pill: Enter (입장)!) */}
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
              aria-label="Enter Fire Station (소방서 입장)"
            >
              <span className="wc-lobby-chip">
                <strong>🚪 Enter</strong>
                <small>(입장)</small>
              </span>
            </button>
          </div>

          {/* Touch-anywhere driveway layer so tapping ground moves the boy directly! */}
          <div
            className="courtyard-ground-tap"
            onClick={handleGroundClick}
            role="button"
            tabIndex={-1}
            aria-label="Tap ground to walk (바닥 터치 이동)"
          />

          {/* FULL-BODY EMERGED VEHICLE ON SUNLIT COURTYARD (Balanced size, tap to board!) */}
          {emergedBay && emergedInfo && (
            <button
              key={emergedBay.id}
              type="button"
              className={`stage-emerged-vehicle cat-${emergedBay.category} type-${emergedBay.vehicleType}`}
              onClick={() => onEmergedVehicleTap(emergedBay)}
              aria-label={`Get in ${emergedInfo.nameEn}`}
            >
              <div className="ev-ground-shadow" />
              <div className="ev-headlight-beam" />
              <img
                src={emergedInfo.spriteSrc}
                alt={emergedInfo.nameEn}
                className="ev-sprite-img"
                draggable={false}
              />
              <div className="ev-siren-red" />
              <div className="ev-siren-blue" />
              <span className="ev-name-pill">
                {emergedInfo.emoji} {emergedInfo.nameEn} ({emergedInfo.nameKo}) · Tap to Ride!
              </span>
            </button>
          )}
        </>
      ) : (
        <img
          key={bgImage}
          src={bgImage}
          alt={station.nameKo}
          className={`scene-bg-image ${isDriving ? 'bg-driving-shake' : ''}`}
          draggable={false}
        />
      )}

      {/* ==================== INSIDE FIRE STATION: FIREFIGHTER + AI MOTION 119 PARAMEDIC ==================== */}
      {view === 'inside-station' && (
        <>
          <button
            type="button"
            className="station-firefighter-hotspot"
            onClick={() => onTriggerAction('meet_firefighter')}
            aria-label="Say hello to Firefighter (소방관 인사)"
          >
            <span className="station-role-tag ff-role-tag">
              🚒 Firefighter (소방관)
            </span>
          </button>

          <div className="station-paramedic-pos">
            <div className="station-role-tag pm-role-tag">
              🩺 119 Paramedic (구급대원)
            </div>
            <ParamedicCharacter
              isTalking={paramedicTalking}
              isWaving={paramedicWaving}
              onTap={() => onTriggerAction('meet_paramedic')}
            />
          </div>

          <div className="interior-controls-bar station-interior-bar">
            <button
              type="button"
              className="ic-btn ic-amber"
              onClick={() => onTriggerAction('meet_firefighter')}
            >
              <span>🚒</span>
              <strong>Firefighter (소방관)</strong>
            </button>
            <button
              type="button"
              className="ic-btn ic-rose"
              onClick={() => onTriggerAction('meet_paramedic')}
            >
              <span>🩺</span>
              <strong>Paramedic (구급대원)</strong>
            </button>
            <button
              type="button"
              className="ic-btn ic-blue"
              onClick={() => onTriggerAction('high_five')}
            >
              <span>🙌</span>
              <strong>High Five (하이파이브)</strong>
            </button>
            <button
              type="button"
              className="ic-btn ic-slate"
              onClick={() => onTriggerAction('exit_vehicle')}
            >
              <span>🚪</span>
              <strong>Outside (밖으로)</strong>
            </button>
          </div>
        </>
      )}

      {/* ==================== 4 VEHICLE INTERIORS (INTERIOR ONLY — NO CHARACTER OVERLAY!) ==================== */}
      {view === 'inside-ladder-truck' && (
        <div className="interior-hud-badge hud-ladder">
          ⬆️ Ladder Fire Truck (사다리 소방차 실내)
        </div>
      )}
      {view === 'inside-hose-truck' && (
        <div className="interior-hud-badge hud-hose">
          🚒 Hose Fire Truck (소방호스 소방차 실내)
        </div>
      )}
      {view === 'inside-119-ambulance' && (
        <div className="interior-hud-badge hud-amb119">
          🚑 119 Ambulance (119 앰뷸런스 실내)
        </div>
      )}
      {view === 'inside-hospital-ambulance' && (
        <div className="interior-hud-badge hud-hospital">
          🏥 Hospital Ambulance (병원용 앰뷸런스 실내)
        </div>
      )}

      {isInsideVehicle && (
        <div className="interior-controls-bar" role="toolbar" aria-label="Vehicle Controls (차량 조작)">
          <button
            type="button"
            className={`ic-btn ${isHospitalAmb ? 'ic-emerald' : 'ic-red'} ${
              isSirenOn ? 'is-active' : ''
            }`}
            onClick={() => onTriggerAction('turn_on_siren')}
          >
            <span>🚨</span>
            <strong>Siren (싸이렌)</strong>
          </button>
          <button
            type="button"
            className={`ic-btn ic-amber ${isAnnouncing ? 'is-active' : ''}`}
            onClick={() => onTriggerAction('announce_pa')}
          >
            <span>📢</span>
            <strong>Announce (안내)</strong>
          </button>
          <button
            type="button"
            className={`ic-btn ic-blue ${isDriving ? 'is-active' : ''}`}
            onClick={() => onTriggerAction('drive_truck')}
          >
            <span>🚗</span>
            <strong>Drive (출발)</strong>
          </button>
          <button
            type="button"
            className={`ic-btn ic-${specialInteriorBtn.tone}`}
            onClick={() => onTriggerAction(specialInteriorBtn.action)}
          >
            <span>{specialInteriorBtn.emoji}</span>
            <strong>{specialInteriorBtn.label}</strong>
          </button>
          <button
            type="button"
            className="ic-btn ic-slate"
            onClick={() => onTriggerAction('exit_vehicle')}
          >
            <span>🚪</span>
            <strong>Exit (내리기)</strong>
          </button>
        </div>
      )}

      {/* Minimal Floating Top-Left Back Button */}
      <button
        type="button"
        className="stage-back-pill"
        onClick={onBackToStations}
      >
        <ArrowLeft size={16} />
        <span>Stations (소방서)</span>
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
          title="English Examples (영어 예시)"
          aria-label="English Examples (영어 예시)"
        >
          <Lightbulb size={18} />
        </button>

        <button
          type="button"
          className="stage-round-btn"
          onClick={onOpenSettings}
          title="Settings (설정)"
          aria-label="Settings (설정)"
        >
          <Settings size={18} />
        </button>
      </div>

      {/* Special Effects Overlays */}
      {isSirenOn && (
        <div
          className={`siren-overlay ${isHospitalAmb ? 'siren-green-mode' : ''}`}
          aria-hidden="true"
        >
          <div className="siren-glow siren-red" />
          <div className="siren-glow siren-blue" />
          <div className="comic-burst burst-siren">
            {isHospitalAmb ? '💚 GREEN SIREN! (녹색 싸이렌)' : '🚨 WEE-WOO! 119!'}
          </div>
        </div>
      )}

      {isAnnouncing && (
        <div className="announce-overlay" aria-hidden="true">
          <div className="announce-wave-pill">
            <span>📢</span>
            <strong>{activeEffect?.label || 'ATTENTION! 119 COMING THROUGH!'}</strong>
          </div>
        </div>
      )}

      {isDriving && (
        <div className="driving-overlay" aria-hidden="true">
          <div className="speed-streak s1" />
          <div className="speed-streak s2" />
          <div className="speed-streak s3" />
          <div className="comic-burst burst-drive">🚗 VROOM! LET&apos;S GO!</div>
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
            left: isInsideVehicle ? '36%' : `${Math.min(renderX + 5, 75)}%`,
            top: isInsideVehicle ? '42%' : `${Math.max(renderY - 14, 28)}%`,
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

      {/* AI Motion Video Loop Twin Boy Character (Hidden inside vehicle interiors per Req #1!) */}
      {!isInsideVehicle && (
        <div
          className="boy-positioner"
          style={{
            left: `${renderX}%`,
            top: `${renderY}%`,
            transitionDuration: `${walkDurationMs}ms`,
          }}
        >
          <BoyCharacter
            character={character}
            pose={boyPose}
            facing={view === 'inside-station' ? 'left' : boyFacing}
            wearingHelmet={wearingHelmet}
            isTalking={isTalking}
            scale={boyScale}
          />
        </div>
      )}

      {/* Live Kid Voice Recognition Subtitle Overlay */}
      {(isListening || kidHeardText) && (
        <div className={`kid-voice-banner ${isListening ? 'listening' : ''}`}>
          <span className="voice-dot" />
          <strong className="voice-transcript">
            {kidHeardText || 'Speak in English! (영어로 말해보세요!)'}
          </strong>
        </div>
      )}
    </div>
  );
};
