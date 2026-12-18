import React from 'react';
import { Award, HelpCircle, Languages, Volume2, VolumeX } from 'lucide-react';
import {
  CHARACTER_ORDER,
  CHARACTERS,
  STATION_ORDER,
  STATIONS,
} from '../data/stations';
import { CharacterId, StationId } from '../types/game';

interface StationMapBarProps {
  currentStation: StationId;
  currentCharacter: CharacterId;
  visitedStations: StationId[];
  earnedBadgesCount: number;
  totalBadgesCount: number;
  slowSpeech: boolean;
  showKoreanHint: boolean;
  sfxEnabled: boolean;
  onSelectStation: (stationId: StationId) => void;
  onSelectCharacter: (charId: CharacterId) => void;
  onToggleSlowSpeech: () => void;
  onToggleKoreanHint: () => void;
  onToggleSfx: () => void;
  onOpenPassport: () => void;
  onOpenPhrasebook: () => void;
}

export const StationMapBar: React.FC<StationMapBarProps> = ({
  currentStation,
  currentCharacter,
  visitedStations,
  earnedBadgesCount,
  totalBadgesCount,
  slowSpeech,
  showKoreanHint,
  sfxEnabled,
  onSelectStation,
  onSelectCharacter,
  onToggleSlowSpeech,
  onToggleKoreanHint,
  onToggleSfx,
  onOpenPassport,
  onOpenPhrasebook,
}) => {
  return (
    <header className="station-map-bar">
      <div className="bar-top-row">
        <div className="brand-block">
          <div className="brand-crest">119</div>
          <div className="brand-titles">
            <h1>Fire Station English</h1>
            {showKoreanHint && <span className="brand-ko">어린이 소방서 영어 탐험</span>}
          </div>
        </div>

        {/* Twin Character Switcher: 장현빈 vs 장태빈 (Req #6) */}
        <div className="character-switcher" role="group" aria-label="Choose character">
          {CHARACTER_ORDER.map((cid) => {
            const c = CHARACTERS[cid];
            const active = currentCharacter === cid;
            return (
              <button
                key={cid}
                type="button"
                className={`char-switch-pill ${active ? 'active' : ''}`}
                onClick={() => onSelectCharacter(cid)}
                style={
                  active
                    ? { borderColor: c.shirtColor, backgroundColor: `${c.shirtColor}24` }
                    : undefined
                }
              >
                <span
                  className="char-color-dot"
                  style={{ backgroundColor: c.shirtColor }}
                />
                <strong>{c.nameKo}</strong>
              </button>
            );
          })}
        </div>

        {/* Utility Controls */}
        <div className="toolbar-actions">
          <button
            type="button"
            className="tool-pill badge-pill"
            onClick={onOpenPassport}
            title="119 Explorer Stamp Book"
          >
            <Award size={15} />
            <span>
              {earnedBadgesCount}/{totalBadgesCount}
            </span>
          </button>

          <button
            type="button"
            className={`tool-pill ${slowSpeech ? 'active' : ''}`}
            onClick={onToggleSlowSpeech}
            title="Toggle Slow English Voice"
          >
            <span>{slowSpeech ? '🐢 Slow' : '🐇 Normal'}</span>
          </button>

          <button
            type="button"
            className={`tool-pill ${showKoreanHint ? 'active' : ''}`}
            onClick={onToggleKoreanHint}
            title="Toggle Korean helper hints"
          >
            <Languages size={14} />
            <span>{showKoreanHint ? '한글 ON' : 'EN Only'}</span>
          </button>

          <button
            type="button"
            className="tool-icon-btn"
            onClick={onToggleSfx}
            title={sfxEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            aria-label="Toggle sound effects"
          >
            {sfxEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            type="button"
            className="tool-icon-btn"
            onClick={onOpenPhrasebook}
            title="English phrase guide"
            aria-label="Open phrase guide"
          >
            <HelpCircle size={16} />
          </button>
        </div>
      </div>

      {/* 5 Korean Fire Stations Map Strip (Req #2) */}
      <nav className="station-tabs" aria-label="5 Korean fire stations">
        {STATION_ORDER.map((id) => {
          const st = STATIONS[id];
          const active = currentStation === id;
          const visited = visitedStations.includes(id);
          return (
            <button
              key={id}
              type="button"
              className={`station-tab ${active ? 'active' : ''}`}
              onClick={() => onSelectStation(id)}
              style={
                active
                  ? { borderColor: st.themeColor, backgroundColor: `${st.themeColor}18` }
                  : undefined
              }
            >
              <span className="tab-emoji">{st.badgeEmoji}</span>
              <span className="tab-labels">
                <strong>{st.nameKo}</strong>
                {showKoreanHint && (
                  <small className="tab-shutter-count">셔터 {st.bays.length}개</small>
                )}
              </span>
              {visited && <span className="visited-dot" title="Visited">✓</span>}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
