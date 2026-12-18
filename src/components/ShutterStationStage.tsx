import React from 'react';
import {
  GarageBayConfig,
  ShutterState,
  StationConfig,
} from '../types/game';
import { getVehicleInfo } from '../data/stations';
import { ParkedVehicleSvg } from './ParkedVehicleSvg';

interface ShutterStationStageProps {
  station: StationConfig;
  shutterStates: Record<string, ShutterState>;
  activeBayId: string | null;
  showKoreanHint: boolean;
  onBayTap: (bay: GarageBayConfig) => void;
  onLobbyTap: () => void;
  onHoseTap: () => void;
}

export const ShutterStationStage: React.FC<ShutterStationStageProps> = ({
  station,
  shutterStates,
  activeBayId,
  showKoreanHint,
  onBayTap,
  onLobbyTap,
  onHoseTap,
}) => {
  const renderBay = (bay: GarageBayConfig) => {
    const state: ShutterState = shutterStates[bay.id] ?? 'closed';
    const isOpening = state === 'opening';
    const isOpen = state === 'open';
    const lightsOn = isOpening || isOpen;
    const isActive = activeBayId === bay.id;
    const vInfo = getVehicleInfo(bay);

    return (
      <button
        key={bay.id}
        type="button"
        className={`garage-bay state-${state} ${isActive ? 'bay-active' : ''}`}
        onClick={() => onBayTap(bay)}
        title={`${bay.codeKo}: ${vInfo.nameEn} (${vInfo.nameKo})`}
      >
        {/* Bay Top Emergency Lamp */}
        <div
          className={`bay-beacon ${isOpening ? 'blinking' : isOpen ? 'lit' : ''}`}
        />

        {/* Opening 3-Second Visual Indicator */}
        {isOpening && (
          <div className="shutter-opening-tag">⬆️ Opening...</div>
        )}

        {/* Vehicle Label Chip Appears Once Open */}
        {isOpen && (
          <div className={`bay-revealed-chip cat-${bay.category}`}>
            <span>{vInfo.emoji}</span>
            <strong>{showKoreanHint ? vInfo.nameKo : vInfo.nameEn}</strong>
          </div>
        )}

        {/* Bay Opening Frame with Hazard Pillars */}
        <div className="bay-frame">
          <div className="hazard-pillar left" />
          <div className="hazard-pillar right" />

          {/* Lit Garage Interior + Vehicle Inside */}
          <div className={`bay-interior ${lightsOn ? 'lit' : ''}`}>
            <div className="bay-ceiling-lamp" />
            {lightsOn && <div className="bay-emergency-glow" />}
            <ParkedVehicleSvg type={bay.vehicleType} lightsOn={lightsOn} />
          </div>

          {/* Translucent Frosted Rolling Shutter Door (3-Second Smooth Roll-Up) */}
          <div className={`rolling-shutter shutter-${state}`}>
            <div className="shutter-slat" />
            <div className="shutter-slat" />
            <div className="shutter-slat" />
            <div className="shutter-slat shutter-code-row">
              <span className="shutter-code-text">{bay.codeKo}</span>
            </div>
            <div className="shutter-slat shutter-window-row">
              <span className="shutter-peep-win" />
              <span className="shutter-peep-win" />
            </div>
            <div className="shutter-slat" />
            <div className="shutter-bottom-rail" />
          </div>
        </div>
      </button>
    );
  };

  const renderLobby = () => (
    <button
      key="station-lobby"
      type="button"
      className="station-lobby-bay"
      onClick={onLobbyTap}
      title='Say "Go inside the fire station!" to meet the firefighter'
    >
      <div className="lobby-awning">
        <span>119 현관</span>
      </div>
      <div className="lobby-glass-doors">
        <div className="lobby-door-pane" />
        <div className="lobby-door-pane" />
        <div className="lobby-ff-badge">
          <span>🧑‍🚒</span>
          <small>{showKoreanHint ? '소방관 만나기' : 'Firefighter'}</small>
        </div>
      </div>
    </button>
  );

  const buildGroundFloorSlots = () => {
    if (station.lobbyPosition === 'left') {
      return [renderLobby(), ...station.bays.map(renderBay)];
    }
    if (station.lobbyPosition === 'center') {
      const half = Math.floor(station.bays.length / 2);
      return [
        ...station.bays.slice(0, half).map(renderBay),
        renderLobby(),
        ...station.bays.slice(half).map(renderBay),
      ];
    }
    return [...station.bays.map(renderBay), renderLobby()];
  };

  return (
    <div className={`shutter-station-world arch-${station.architecture}`}>
      {/* Scenic Korean Town Sky Backdrop */}
      <div className="town-sky-backdrop" aria-hidden="true">
        <div className="sky-cloud c1" />
        <div className="sky-cloud c2" />
        <div className="sky-cloud c3" />

        {station.architecture === 'songdo-modern' && (
          <div className="skyline-songdo">
            <div className="tower t1" />
            <div className="tower t2" />
            <div className="tower t3" />
          </div>
        )}
        {station.architecture === 'daegu-split' && (
          <div className="skyline-daegu">
            <div className="daegu-mountain" />
            <div className="daegu-83tower" />
          </div>
        )}
        {station.architecture === 'incheon-hq' && (
          <div className="skyline-incheon">
            <span className="sky-plane">✈️</span>
            <div className="sea-horizon" />
          </div>
        )}
        {station.architecture === 'mokgam-cozy' && (
          <div className="skyline-mokgam">
            <div className="green-hill h1" />
            <div className="green-hill h2" />
          </div>
        )}
        {station.architecture === 'siheung-civic' && (
          <div className="skyline-siheung">
            <div className="park-trees" />
          </div>
        )}
      </div>

      {/* Main Korean Fire Station Building Structure */}
      <div className="station-building-body">
        <div className="building-upper-facade">
          <div className="emblem-panel-119">
            <span className="glow-119-num">119</span>
            <svg viewBox="0 0 64 42" className="phoenix-emblem-svg" aria-hidden="true">
              <path
                d="M32 6 C26 14 14 14 4 10 C8 20 16 24 24 24 L20 34 L32 28 L44 34 L40 24 C48 24 56 20 60 10 C50 14 38 14 32 6 Z"
                fill="#FEF08A"
                stroke="#F59E0B"
                strokeWidth="2"
              />
              <circle cx="32" cy="18" r="4.5" fill="#EF4444" />
            </svg>
          </div>

          <div className="facade-right-wing">
            <div className="facade-signboard-box">
              <div className="facade-sign-ko">{station.nameKo}</div>
              <div className="facade-sign-en">{station.nameEn}</div>
            </div>

            <div className="second-floor-windows">
              <div className="win-unit"><span className="win-awning" /></div>
              <div className="win-unit lit-win"><span className="win-awning" /></div>
              <div className="win-unit"><span className="win-awning" /></div>
              <div className="win-unit lit-win"><span className="win-awning" /></div>
              {station.bays.length >= 5 && (
                <div className="win-unit"><span className="win-awning" /></div>
              )}
            </div>
          </div>

          {station.architecture === 'mokgam-cozy' && (
            <div className="mokgam-watchtower" aria-hidden="true">
              <div className="watchtower-cap" />
              <div className="watchtower-win" />
            </div>
          )}
        </div>

        <div className="shutter-header-beam">
          <span className="beam-count-tag">
            셔터 {station.bays.length}개 · 가까이 가면 3초간 열려요!
          </span>
        </div>

        <div
          className={`garage-bay-row bay-count-${station.bays.length} lobby-${station.lobbyPosition}`}
        >
          {buildGroundFloorSlots()}
        </div>
      </div>

      {/* Sunlit Front Apron Courtyard */}
      <div className="station-apron-floor">
        <div className="apron-stripe-line" />
        <div className="apron-crosshatch" />

        <button
          type="button"
          className="apron-hydrant-btn"
          style={{ left: `${station.hoseXPercent}%` }}
          onClick={onHoseTap}
          title='Say "Walk to the hose!" or "Spray water!"'
        >
          <svg viewBox="0 0 68 72" className="hydrant-svg" aria-hidden="true">
            <ellipse cx="34" cy="66" rx="26" ry="5" fill="#475569" opacity="0.28" />
            <circle cx="48" cy="56" r="13" fill="#FACC15" stroke="#A16207" strokeWidth="2.5" />
            <circle cx="48" cy="56" r="7" fill="#FEF08A" stroke="#A16207" strokeWidth="2" />
            <rect x="16" y="26" width="18" height="36" rx="4" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
            <path d="M14 28 C14 14 36 14 36 28 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
            <rect x="10" y="34" width="30" height="8" rx="3" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="2" />
            <rect x="12" y="58" width="26" height="7" rx="3" fill="#991B1B" />
          </svg>
        </button>
      </div>
    </div>
  );
};
