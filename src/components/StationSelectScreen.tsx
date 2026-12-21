import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { STATION_ORDER, STATIONS } from '../data/stations';
import { CharacterProfile, StationId } from '../types/game';

interface StationSelectScreenProps {
  character: CharacterProfile;
  visitedStations: StationId[];
  onSelectStation: (stationId: StationId) => void;
  onBackToCharacter: () => void;
}

/**
 * Screen 2 (Tablet & Smartphone First):
 * Clean illustrated gallery of the 5 Korean Fire Stations.
 * Tapping any station enters Screen 3 with the character standing in front!
 */
export const StationSelectScreen: React.FC<StationSelectScreenProps> = ({
  character,
  visitedStations,
  onSelectStation,
  onBackToCharacter,
}) => {
  return (
    <div className="full-screen-flow">
      <div className="station-picker-shell">
        <header className="picker-top-bar">
          <button
            type="button"
            className="picker-back-btn"
            onClick={onBackToCharacter}
          >
            <ArrowLeft size={18} />
            <span>캐릭터 바꾸기</span>
          </button>

          <div className="picker-who-chip" style={{ borderColor: character.shirtColor }}>
            <img src={character.spriteSrc} alt={character.nameKo} />
            <strong>{character.nameKo}</strong>
          </div>
        </header>

        <div className="picker-heading">
          <h2>어느 소방서로 갈까요?</h2>
          <p>Choose a Korean Fire Station!</p>
        </div>

        <div className="station-card-grid">
          {STATION_ORDER.map((id) => {
            const st = STATIONS[id];
            const visited = visitedStations.includes(id);
            return (
              <button
                key={id}
                type="button"
                className="station-pick-card"
                onClick={() => onSelectStation(id)}
              >
                <div className="station-thumb-wrap">
                  <img
                    src={st.courtyardImage}
                    alt={st.nameKo}
                    draggable={false}
                  />
                  {/* Signboard preview on thumbnail too! */}
                  <div
                    className="thumb-signboard"
                    style={{
                      left: `${st.signboard.left}%`,
                      top: `${st.signboard.top}%`,
                      width: `${st.signboard.width}%`,
                      height: `${st.signboard.height}%`,
                    }}
                  >
                    <span>{st.nameKo}</span>
                  </div>
                  <span className="thumb-shutter-pill">
                    셔터 {st.bays.length}개
                  </span>
                  {visited && <span className="thumb-visited-badge">✓</span>}
                </div>

                <div className="station-card-info">
                  <div className="station-card-title-row">
                    <span className="station-card-emoji">{st.badgeEmoji}</span>
                    <strong>{st.nameKo}</strong>
                  </div>
                  <small>{st.summaryKo}</small>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
