import React from 'react';
import { Siren } from 'lucide-react';
import { CHARACTER_ORDER, CHARACTERS } from '../data/stations';
import { CharacterId } from '../types/game';

interface WelcomeOverlayProps {
  onStart: (id: CharacterId) => void;
  onRescue: () => void;
}

export const WelcomeOverlay: React.FC<WelcomeOverlayProps> = ({ onStart, onRescue }) => (
  <div
    className="welcome-overlay"
    role="dialog"
    aria-modal="true"
    aria-labelledby="welcome-title"
    onKeyDown={(event) => {
      if (event.key !== 'Tab') return;
      const buttons = event.currentTarget.querySelectorAll('button');
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }}
  >
    <img
      className="welcome-scene-art"
      src={`${import.meta.env.BASE_URL}assets/station-siheung.jpg`}
      alt=""
      fetchPriority="high"
    />
    <button className="welcome-rescue-shortcut" type="button" onClick={onRescue} aria-label="Play Siheung Street Rescue">
      <Siren size={18} aria-hidden="true" /> <span lang="ko">시흥 출동</span>
    </button>
    <div className="welcome-scene">
      <h1 id="welcome-title" className="welcome-scene-title">
        <span>119 Fire Station</span>{' '}
        <span>English Adventure</span>
      </h1>
      <div className="welcome-scene-picks" role="group" aria-label="캐릭터 선택">
        {CHARACTER_ORDER.map((id, index) => {
          const character = CHARACTERS[id];
          return (
            <button
              key={id}
              type="button"
              className="welcome-explorer"
              onClick={() => onStart(id)}
              autoFocus={index === 0}
            >
              <img src={character.spriteSrc} alt="" />
              <strong>{character.nameKo}</strong>
            </button>
          );
        })}
      </div>
    </div>
  </div>
);
