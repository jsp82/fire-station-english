import React, { useState } from 'react';
import { ArrowLeft, ChevronDown, Keyboard, Map, Mic, MicOff, Send, Settings, Volume2 } from 'lucide-react';
import { AMBULANCE_ORDER, AMBULANCE_TYPES, CHARACTER_ORDER, CHARACTERS, FIRE_TRUCK_ORDER, FIRE_TRUCK_TYPES, STATION_ORDER, STATIONS } from '../data/stations';
import { AmbulanceType, CharacterId, FireTruckType, StationId, SuggestedAction } from '../types/game';
import './StationPlay.css';

const stops: Record<StationId, { name: string; x: number; y: number }> = {
  incheon: { name: '인천강서', x: 28, y: 23 },
  songdo: { name: '송도', x: 21, y: 51 },
  siheung: { name: '시흥시청', x: 53, y: 39 },
  mokgam: { name: '목감', x: 72, y: 62 },
  daegu: { name: '대구달서', x: 58, y: 84 },
};

interface MapProps {
  current: StationId | null;
  visited: StationId[];
  onChoose: (id: StationId) => void;
  onBack?: () => void;
}

export function StationPicker({ current, visited, onChoose, onBack }: MapProps) {
  return (
    <main className="station-picker-screen">
      <header className="station-picker-title">
        {onBack && <button type="button" className="fs-nav-chip fs-map-back" onClick={onBack}><ArrowLeft size={19} /><span>돌아가기</span></button>}
        <h1>소방서 지도</h1>
        <p>어느 소방서에 갈까요?</p>
      </header>
      <div className="station-route-map" aria-label="소방서 5곳" role="group">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <pattern id="map-dots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".11" fill="#387c82" opacity=".27" /></pattern>
          </defs>
          <rect width="100" height="100" fill="#c6eafa"/>
          <path d="M0 6L30 3 40 9 60 0H100V100H24L31 92 19 83 24 73 10 64 15 58 0 44Z" fill="#d8ecd0"/>
          <path d="M0 6L30 3 40 9 60 0H100V100H24L31 92 19 83 24 73 10 64 15 58 0 44Z" fill="url(#map-dots)"/>
          <path d="M28 23C24 34 16 40 21 51S47 56 53 39C58 27 85 40 78 55S59 63 58 84" fill="none" stroke="#fffaf0" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M28 23C24 34 16 40 21 51S47 56 53 39C58 27 85 40 78 55S59 63 58 84" fill="none" stroke="#e99772" strokeWidth="1.1" strokeLinecap="round" strokeDasharray="2 2" />
          <path d="M72 62L78 55" fill="none" stroke="#e99772" strokeWidth="1.1" strokeLinecap="round" strokeDasharray="2 2" />
          <path d="M93 18l-3-6-3 6m3-6v13" fill="none" stroke="#507266" strokeWidth=".7" strokeLinecap="round" />
        </svg>
        {STATION_ORDER.map((id) => {
          const stop = stops[id];
          return <button
            type="button"
            key={id}
            className="fs-map-pin"
            aria-label={STATIONS[id].nameKo}
            aria-current={current === id ? 'location' : undefined}
            onClick={() => onChoose(id)}
            style={{ left: `${stop.x}%`, top: `${stop.y}%`, '--pin-color': STATIONS[id].themeColor } as React.CSSProperties}
          >
            <span className="fs-map-pin-icon" aria-hidden="true">{STATIONS[id].badgeEmoji}</span>
            <strong>{stop.name}</strong>
            {visited.includes(id) && <span className="fs-map-visited" title="방문 완료" aria-label="방문 완료">✓</span>}
          </button>;
        })}
      </div>
    </main>
  );
}

interface SceneMenuProps {
  stationName: string;
  characterId: CharacterId;
  slow: boolean;
  korean: boolean;
  sfx: boolean;
  badges: string;
  onMap?: () => void;
  onSlow: () => void;
  onKorean: () => void;
  onSfx: () => void;
  onCharacter: (id: CharacterId) => void;
  onPassport: () => void;
  onPhrases: () => void;
  onTruck: (type: FireTruckType) => void;
  onAmbulance: (type: AmbulanceType) => void;
}

export function SceneMenu(props: SceneMenuProps) {
  return (
    <header className="fs-scene-nav">
      {props.onMap ? <button type="button" className="fs-nav-chip" onClick={props.onMap}><Map size={19} /><span>지도</span></button> : <span />}
      <span className="fs-station-label">{props.stationName}</span>
      <details className="fs-scene-more" onKeyDown={event => {
        if (event.key === 'Escape' && event.currentTarget.open) {
          event.currentTarget.open = false;
          event.currentTarget.querySelector('summary')?.focus();
        }
      }}>
        <summary className="fs-nav-chip" aria-label="설정"><Settings size={19} /></summary>
        <div className="fs-scene-settings" onClick={(event) => {
          if ((event.target as HTMLElement).closest('button')) event.currentTarget.closest('details')?.removeAttribute('open');
        }}>
          <div className="fs-setting-grid">
            {CHARACTER_ORDER.map(id => <button type="button" key={id} aria-pressed={id === props.characterId} onClick={() => props.onCharacter(id)}>{CHARACTERS[id].nameKo}</button>)}
            <button type="button" onClick={props.onSlow}>목소리 · {props.slow ? '느리게' : '보통'}</button>
            <button type="button" onClick={props.onKorean}>한글 · {props.korean ? '켜짐' : '꺼짐'}</button>
            <button type="button" onClick={props.onSfx}>효과음 · {props.sfx ? '켜짐' : '꺼짐'}</button>
            <button type="button" onClick={props.onPassport}>스탬프 {props.badges}</button>
            <button type="button" onClick={props.onPhrases}>표현 모음</button>
          </div>
          {props.onMap && <>
            <p>소방차</p>
            <div className="fs-setting-grid">{FIRE_TRUCK_ORDER.map(type => <button type="button" key={type} onClick={() => props.onTruck(type)}>{FIRE_TRUCK_TYPES[type].nameKo}</button>)}</div>
            <p>구급차</p>
            <div className="fs-setting-grid">{AMBULANCE_ORDER.map(type => <button type="button" key={type} onClick={() => props.onAmbulance(type)}>{AMBULANCE_TYPES[type].nameKo}</button>)}</div>
          </>}
        </div>
      </details>
    </header>
  );
}

interface TalkProps {
  actions: SuggestedAction[];
  active: boolean;
  supported: boolean;
  error: string | null;
  korean: boolean;
  onMic: () => void;
  onListen: (text: string) => void;
  onType: (text: string) => void;
}

export function StationTalk({ actions, active, supported, error, korean, onMic, onListen, onType }: TalkProps) {
  const [keyboard, setKeyboard] = useState(false);
  const [typed, setTyped] = useState('');
  const [primary, ...suggestions] = actions;
  return (
    <section className="fs-talk" aria-label="English voice controls">
      <div className="fs-talk-primary">
        <h2 aria-live="polite">{primary.english}</h2>
        <button type="button" className="fs-listen" onClick={() => onListen(primary.english)} aria-label="Hear the phrase"><Volume2 size={21} /></button>
      </div>
      <button type="button" className={`fs-mic ${active ? 'active' : ''}`} aria-pressed={active} onClick={supported ? onMic : () => setKeyboard(true)}>
        {supported ? <Mic size={31} /> : <MicOff size={27} />}
        <span>{active ? 'Listening…' : supported ? 'Tap to speak' : 'Type instead'}</span>
      </button>
      {error && <p className="fs-mic-error" role="status">{error}</p>}
      <div className="fs-talk-extras">
        <button type="button" className="fs-subtle" aria-expanded={keyboard} onClick={() => setKeyboard(value => !value)}><Keyboard size={17} />{keyboard ? 'Hide typing' : 'Type instead'}</button>
        {suggestions.length > 0 && <details className="fs-suggestions">
          <summary className="fs-subtle">More to say <ChevronDown size={15} /></summary>
          <div className="fs-suggestion-options">
            {suggestions.map(item => <button type="button" key={item.id} onClick={() => onListen(item.english)}><Volume2 size={16} /><span>{item.english}{korean && <small>{item.korean}</small>}</span></button>)}
          </div>
        </details>}
      </div>
      {keyboard && <form className="fs-type-form" onSubmit={e => {
        e.preventDefault();
        if (!typed.trim()) return;
        onType(typed.trim());
        setTyped('');
      }}>
        <input aria-label="Type English command" placeholder={primary.english} value={typed} onChange={e => setTyped(e.target.value)} />
        <button type="submit" aria-label="Send command"><Send size={20} /></button>
      </form>}
    </section>
  );
}
