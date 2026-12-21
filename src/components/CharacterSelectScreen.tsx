import React from 'react';
import { CHARACTER_ORDER, CHARACTERS } from '../data/stations';
import { CharacterId } from '../types/game';

interface CharacterSelectScreenProps {
  onSelectCharacter: (id: CharacterId) => void;
}

/**
 * Screen 1 (Tablet & Smartphone First):
 * English-primary with Korean helper subtitles for Hyunbin (장현빈) & Taebin (장태빈).
 */
export const CharacterSelectScreen: React.FC<CharacterSelectScreenProps> = ({
  onSelectCharacter,
}) => {
  return (
    <div className="full-screen-flow">
      <div className="select-card-shell">
        <div className="hero-banner-watercolor">
          <img
            src="/assets/station-siheung.jpg"
            alt="119 Fire Station English Adventure"
            draggable={false}
          />
          <div className="hero-banner-overlay">
            <span className="hero-crest">119</span>
            <div>
              <h1>Fire Station English Adventure</h1>
              <p>(119 소방서 영어 탐험)</p>
            </div>
          </div>
        </div>

        <div className="select-body">
          <h2 className="select-prompt">
            Who is exploring today?
            <span>(누구와 함께 출발할까요?)</span>
          </h2>

          <div className="twin-choice-grid">
            {CHARACTER_ORDER.map((cid) => {
              const c = CHARACTERS[cid];
              const shirtEn = cid === 'hyunbin' ? 'Sky Blue' : 'Mint Green';
              return (
                <button
                  key={cid}
                  type="button"
                  className="twin-choice-card"
                  onClick={() => onSelectCharacter(cid)}
                  style={{ borderColor: c.shirtColor }}
                >
                  <div
                    className="twin-avatar-bg"
                    style={{ backgroundColor: `${c.shirtColor}24` }}
                  >
                    <img
                      src={c.spriteSrc}
                      alt={`${c.nameEn} (${c.nameKo})`}
                      draggable={false}
                    />
                  </div>
                  <strong className="twin-name">
                    {c.nameEn} ({c.nameKo})
                  </strong>
                  <span
                    className="twin-shirt-pill"
                    style={{ backgroundColor: c.shirtColor }}
                  >
                    {shirtEn} ({c.shirtLabelKo})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
