import React, { useState } from 'react';
import { Keyboard, Mic, MicOff, Send, Volume2 } from 'lucide-react';
import {
  AMBULANCE_ORDER,
  AMBULANCE_TYPES,
  FIRE_TRUCK_ORDER,
  FIRE_TRUCK_TYPES,
} from '../data/stations';
import {
  AmbulanceType,
  CharacterProfile,
  FireTruckType,
  SuggestedAction,
} from '../types/game';

interface VoiceControlDockProps {
  character: CharacterProfile;
  currentFireTruckType: FireTruckType;
  currentAmbulanceType: AmbulanceType;
  examples: [SuggestedAction, SuggestedAction, SuggestedAction];
  rescueMode?: boolean;
  isListening: boolean;
  micSupported: boolean;
  micError: string | null;
  showKoreanHint: boolean;
  highlightedActionId: string | null;
  onToggleMic: () => void;
  onListenExample: (phrase: string) => void;
  onSubmitTypedEnglish: (text: string) => void;
  onSelectFireTruckType: (type: FireTruckType) => void;
  onSelectAmbulanceType: (type: AmbulanceType) => void;
}

export const VoiceControlDock: React.FC<VoiceControlDockProps> = ({
  character,
  currentFireTruckType,
  currentAmbulanceType,
  examples,
  rescueMode = false,
  isListening,
  micSupported,
  micError,
  showKoreanHint,
  highlightedActionId,
  onToggleMic,
  onListenExample,
  onSubmitTypedEnglish,
  onSelectFireTruckType,
  onSelectAmbulanceType,
}) => {
  const [showKeyboardFallback, setShowKeyboardFallback] = useState(false);
  const [typedInput, setTypedInput] = useState('');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = typedInput.trim();
    if (!cleaned) return;
    onSubmitTypedEnglish(cleaned);
    setTypedInput('');
  };

  return (
    <section className="voice-dock" aria-label="English voice controls">
      {/* 3 Fire Truck Types + 3 Ambulance Types Strip (Req #3) */}
      {!rescueMode && <div className="vehicle-showcase-strip">
        <div className="vehicle-group">
          <span className="vg-label">🚒 소방차 3종</span>
          <div className="vg-pills">
            {FIRE_TRUCK_ORDER.map((type) => {
              const info = FIRE_TRUCK_TYPES[type];
              const isHere = currentFireTruckType === type;
              return (
                <button
                  key={type}
                  type="button"
                  className={`vehicle-pill ${isHere ? 'active-truck' : ''}`}
                  onClick={() => onSelectFireTruckType(type)}
                  title={`${info.nameEn} — ${info.shortDescEn}`}
                >
                  <span>{info.emoji}</span>
                  <strong>{info.nameKo}</strong>
                </button>
              );
            })}
          </div>
        </div>

        <div className="vehicle-group">
          <span className="vg-label">🚑 구급차 3종</span>
          <div className="vg-pills">
            {AMBULANCE_ORDER.map((type) => {
              const info = AMBULANCE_TYPES[type];
              const isHere = currentAmbulanceType === type;
              return (
                <button
                  key={type}
                  type="button"
                  className={`vehicle-pill ${isHere ? 'active-amb' : ''}`}
                  onClick={() => onSelectAmbulanceType(type)}
                  title={`${info.nameEn} — ${info.shortDescEn}`}
                >
                  <span>{info.emoji}</span>
                  <strong>{info.nameKo}</strong>
                </button>
              );
            })}
          </div>
        </div>
      </div>}

      <div className="dock-header-row">
        <div className="dock-title">
          <span className="dock-badge">SAY IN ENGLISH</span>
          <h2>
            {rescueMode ? 'Say “Spray water!”' : 'Speak to move ' + character.nameKo + '!'}{' '}
            {showKoreanHint && !rescueMode && (
              <span className="dock-ko-sub">
                (영어로 말해야 {character.nameKo} 캐릭터가 움직여요!)
              </span>
            )}
          </h2>
        </div>

        <button
          type="button"
          className={`keyboard-toggle-btn ${showKeyboardFallback ? 'active' : ''}`}
          onClick={() => setShowKeyboardFallback((prev) => !prev)}
          title="Type English if microphone is unavailable"
        >
          <Keyboard size={16} />
          <span>{showKeyboardFallback ? 'Hide Typing' : 'No Mic? Type English'}</span>
        </button>
      </div>

      <div className="dock-main-grid">
        {/* Big Primary Voice Microphone Button */}
        <div className="mic-panel">
          <button
            type="button"
            className={`big-mic-btn ${isListening ? 'listening' : ''} ${!micSupported ? 'unsupported' : ''}`}
            onClick={onToggleMic}
            aria-pressed={isListening}
          >
            {isListening && (
              <>
                <span className="mic-pulse-ring r1" />
                <span className="mic-pulse-ring r2" />
              </>
            )}
            <span className="mic-icon-circle">
              {isListening ? <Mic size={34} /> : micSupported ? <Mic size={34} /> : <MicOff size={32} />}
            </span>
            <span className="mic-btn-copy">
              <strong>{isListening ? 'Listening...' : 'Tap & Speak!'}</strong>
              <small>
                {isListening
                  ? 'Say an English sentence!'
                  : showKoreanHint
                    ? '눌러서 영어로 말하기 (Space)'
                    : 'Press Space or Tap'}
              </small>
            </span>
          </button>

          {micError && <div className="mic-error-pill">{micError}</div>}
        </div>

        {/* 3 Contextual Example Action Cards */}
        <div className={rescueMode ? 'examples-grid rescue-example-grid' : 'examples-grid'} role="list" aria-label={rescueMode ? 'Rescue voice command' : 'Three example actions'}>
          {(rescueMode ? [{ id: 'spray_water', english: 'Spray water!', korean: '물을 뿌려!', emoji: '💦', accent: 'blue' }] : examples).map((item, idx) => {
            const isHighlighted = highlightedActionId === item.id;
            return (
              <div
                key={`${item.id}-${idx}`}
                role="listitem"
                className={`example-card accent-${item.accent} ${isHighlighted ? 'highlighted' : ''}`}
              >
                <div className="example-top">
                  <span className="example-num">Try {idx + 1}</span>
                  <span className="example-emoji" aria-hidden="true">
                    {item.emoji}
                  </span>
                </div>

                <div className="example-phrase">&ldquo;{item.english}&rdquo;</div>

                {showKoreanHint && (
                  <div className="example-ko">{item.korean}</div>
                )}

                <button
                  type="button"
                  className="listen-example-btn"
                  onClick={() => onListenExample(item.english)}
                  title={`Hear "${item.english}" in English`}
                >
                  <Volume2 size={15} />
                  <span>Listen &amp; Repeat</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Optional English Typing Fallback for mic-less environments */}
      {showKeyboardFallback && (
        <form className="keyboard-fallback-form" onSubmit={handleFormSubmit}>
          <input
            type="text"
            value={typedInput}
            onChange={(e) => setTypedInput(e.target.value)}
            placeholder='Type an English command (e.g., "Go inside the fire station!" or "Go to the fire truck!")'
            aria-label="Type English command"
          />
          <button type="submit" className="send-typed-btn">
            <Send size={16} />
            <span>Speak Text</span>
          </button>
        </form>
      )}
    </section>
  );
};
