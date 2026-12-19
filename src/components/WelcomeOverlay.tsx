import React from 'react';
import { Volume2 } from 'lucide-react';
import { CHARACTER_ORDER, CHARACTERS } from '../data/stations';
import { CharacterId } from '../types/game';

interface WelcomeOverlayProps {
  selectedCharacterId: CharacterId;
  onSelectCharacter: (id: CharacterId) => void;
  onStart: () => void;
  onListenWelcome: () => void;
}

export const WelcomeOverlay: React.FC<WelcomeOverlayProps> = ({
  selectedCharacterId,
  onSelectCharacter,
  onStart,
  onListenWelcome,
}) => {
  const selected = CHARACTERS[selectedCharacterId];

  return (
    <div className="welcome-overlay">
      <div className="welcome-card">
        <div className="welcome-art-banner">
          <img src={`${import.meta.env.BASE_URL}assets/station-siheung.jpg`} alt="시흥시청소방서" />
          <div className="welcome-tag">
            🇰🇷 5개 소방서 · 셔터 문 열림 체험 · 소방차 3종 · 구급차 3종
          </div>
        </div>

        <div className="welcome-content">
          <h1>119 Fire Station English Adventure</h1>
          <p className="welcome-ko-title">
            시흥시청 · 목감 · 송도 · 대구달서 · 인천강서 소방서 영어 탐험
          </p>

          <button type="button" className="welcome-listen-btn" onClick={onListenWelcome}>
            <Volume2 size={17} aria-hidden="true" /> Listen to instructions
          </button>

          <div className="welcome-char-picker">
            <p className="picker-label">
              함께 탐험할 어린이 캐릭터를 선택하세요! (Choose your explorer!)
            </p>
            <div className="picker-cards">
              {CHARACTER_ORDER.map((cid) => {
                const c = CHARACTERS[cid];
                const isSelected = selectedCharacterId === cid;
                return (
                  <button
                    key={cid}
                    type="button"
                    className={`picker-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => onSelectCharacter(cid)}
                    style={
                      isSelected
                        ? {
                            borderColor: c.shirtColor,
                            backgroundColor: `${c.shirtColor}20`,
                          }
                        : undefined
                    }
                  >
                    <img src={c.spriteSrc} alt={c.nameKo} />
                    <strong>{c.nameKo}</strong>
                    <span
                      className="shirt-badge"
                      style={{ backgroundColor: c.shirtColor }}
                    >
                      {c.shirtLabelKo}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            className="start-adventure-btn"
            onClick={onStart}
          >
            🚒 {selected.nameKo}과 탐험 시작하기! (Start!)
          </button>
        </div>
      </div>
    </div>
  );
};
