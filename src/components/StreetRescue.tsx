import { useCallback, useEffect, useReducer, useState } from 'react';
import { Mic, MicOff, Music2, VolumeX } from 'lucide-react';
import { FIRE_POSITIONS, initialRescue, isNegatedRescueCommand, parseRescueCommand, rescueReducer, STREET_END } from '../utils/rescueDriving';
import { useRescueMic } from '../utils/useRescueMic';
import { useRescueAudio } from '../utils/useRescueAudio';
import './StreetRescue.css';

const stops = [
  { en: 'School', ko: '초등학교', color: '#edd2a0' },
  { en: 'Market', ko: '동네 시장', color: '#e5b0ba' },
  { en: 'Park', ko: '시흥 공원', color: '#a9c58d' },
];
interface Props { onExit: () => void; exitLabel?: string; korean: boolean; sound: boolean; onSpray: () => void; onClear: () => void }

function FireEngine({ driving }: { driving: boolean }) {
  return (
    <g className={driving ? 'rescue-engine rescue-engine--moving' : 'rescue-engine'}>
      <ellipse cx="165" cy="332" rx="126" ry="13" fill="#10233a" opacity=".27" />
      <g className="rescue-chassis">
        <path d="M57 221h157v82H50v-72q0-10 7-10Z" fill="#dc343e" stroke="#482743" strokeWidth="4" />
        <path d="M206 231h48l26 34v38h-74Z" fill="#e54149" stroke="#482743" strokeWidth="4" strokeLinejoin="round" />
        <path d="M220 240h30l17 24h-47Z" fill="#a9e9ef" stroke="#482743" strokeWidth="3" strokeLinejoin="round" />
        <path d="m224 261 12-18h7l-12 18Z" fill="#ecfbff" opacity=".84" />
        <path d="M49 288h231v17H49Z" fill="#f8e4ab" />
        <path d="M48 306h237" stroke="#283b54" strokeWidth="8" strokeLinecap="round" />
        <rect x="69" y="239" width="75" height="43" rx="4" fill="#bbc9cc" stroke="#5f697d" strokeWidth="3" />
        <path d="M74 248h65m-65 7h65m-65 7h65m-65 7h65" stroke="#80929b" strokeWidth="2" />
        <text x="175" y="272" textAnchor="middle" fill="#fff5e0" fontSize="19" fontWeight="900">119</text>
        <path d="M65 214h130m-130-11h130m-114 0v11m22-11v11m22-11v11m22-11v11m22-11v11m22-11v11" fill="none" stroke="#e7e8d3" strokeWidth="4" strokeLinecap="round" />
        <path d="M194 225v-18l13-8h19" fill="none" stroke="#20354f" strokeWidth="6" strokeLinecap="round" />
        <path d="M194 217v-8l13-8h19" fill="none" stroke="#a1c6ce" strokeWidth="3" strokeLinecap="round" />
        <rect className="rescue-beacon" x="235" y="219" width="15" height="9" rx="4" fill="#ff724f" />
        <rect x="274" y="275" width="9" height="9" rx="2" fill="#fff0a4" />
      </g>
      {[93, 237].map((x) => <g key={x} style={{ transform: 'translate(' + x + 'px, 308px)' }}>
        <g className="rescue-wheel"><circle r="21" fill="#232840" /><circle r="12" fill="#acbbcb" /><circle r="5" fill="#53637b" />
          <path d="M0-11v4M11 0H7M0 11V7M-11 0h4" stroke="#45556f" strokeWidth="2" /></g>
      </g>)}
    </g>
  );
}

const storefronts = ['문구', '약국', '빵집', '분식', '세탁', '부동산', '마트', '카페', '꽃집'];
const blocks = Array.from({ length: 24 }, (_, i) => {
  const x = i * 144 - 38;
  const height = 52 + (i * 31 % 84);
  const target = FIRE_POSITIONS.findIndex(fire => fire >= x && fire < x + 144);
  return { x, height, target, name: target >= 0 ? stops[target].ko : storefronts[i % storefronts.length],
    color: target >= 0 ? stops[target].color : ['#e3d6b8', '#abcac8', '#d6b5a7', '#b8c3dc', '#ead2b4'][i % 5] };
});

function Streets({ camera }: { camera: number }) {
  return <>
    <g transform={`translate(${-camera * .36} 0)`}>
      {Array.from({ length: 31 }, (_, i) => {
        const x = i * 61 - 25, y = 122 - (i * 33 % 63);
        return <g key={i}><rect x={x} y={y} width="49" height={242 - y} rx="2" fill={i % 2 ? '#90b6c2' : '#a8c6cb'} />
          {Array.from({ length: 5 }, (_, floor) => <path key={floor} d={`M${x + 9} ${y + 14 + floor * 16}h7m6 0h7m6 0h5`} stroke="#deeee4" strokeWidth="4" />)}
        </g>;
      })}
    </g>
    <g transform={`translate(${-camera} 0)`}>
      {blocks.filter(b => b.x + 144 > camera && b.x < camera + 640).map(({ x, height, target, name, color }) => <g key={x} transform={`translate(${x} 0)`}>
        <rect x="0" y={231 - height} width="117" height={height} rx="2" fill={color} stroke="#526775" strokeWidth="2" />
        <path d={`M-3 ${230 - height}h123`} stroke="#536778" strokeWidth="5" strokeLinecap="round" />
        {Array.from({ length: Math.floor((height - 44) / 21) }, (_, row) => <g key={row} fill="#6196a6" stroke="#f7edce" strokeWidth="2">
          {[12, 45, 78].map(v => <rect key={v} x={v} y={243 - height + row * 20} width="20" height="12" rx="1" />)}
        </g>)}
        <rect x="8" y="191" width="101" height="17" rx="2" fill={target >= 0 ? '#33586e' : '#f7efd8'} />
        <text x="59" y="204" textAnchor="middle" fontSize="12" fill={target >= 0 ? '#fff7dd' : '#284b60'} fontWeight="800">{name}</text>
        <path d="M10 211h97v20H10Z" fill="#8bbac3" stroke="#556c7a" strokeWidth="2" />
        <path d="M41 213v17m35-17v17" stroke="#edf2dd" strokeWidth="3" />
        <path d="M130 232v-36m0 0h9" fill="none" stroke="#556b78" strokeWidth="3" />
        <circle cx="139" cy="196" r="4" fill="#ffe7a0" />
      </g>)}
    </g>
  </>;
}

export function StreetRescue({ onExit, exitLabel = 'Back to truck', korean, sound, onSpray, onClear }: Props) {
  const [s, dispatch] = useReducer(rescueReducer, initialRescue);
  const [typed, setTyped] = useState('');
  const [typeOpen, setTypeOpen] = useState(false);
  const [heard, setHeard] = useState('');
  const complete = s.cleared.length === FIRE_POSITIONS.length;
  const onSpeech = useCallback((alternatives: string[]) => {
    if (isNegatedRescueCommand(alternatives[0] ?? '')) { setHeard(alternatives[0]); return; }
    const understood = alternatives.map(text => ({ text, command: parseRescueCommand(text) })).find(a => a.command !== null);
    setHeard(understood?.text ?? alternatives[0] ?? '');
    if (understood?.command) dispatch(understood.command);
  }, []);
  const onPause = useCallback(() => dispatch('stop'), []);
  const earlyBrake = useCallback((text: string) => {
    setHeard(text.trim());
    dispatch('stop');
  }, []);
  const { status, error, start, mute } = useRescueMic(onSpeech, onPause, earlyBrake);
  const slow = status !== 'off';
  const { activate, music, toggleMusic } = useRescueAudio(sound, slow, s.direction, complete);

  useEffect(() => {
    if (!s.direction) return;
    let frame = 0, previous = performance.now();
    const move = (now: number) => {
      dispatch({ seconds: Math.max(0, Math.min(0.08, (now - previous) / 1000)) * (slow ? .2 : 1) });
      previous = now;
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [s.direction, slow]);
  useEffect(() => {
    if (s.spraying === null) return;
    onSpray();
    const timeout = window.setTimeout(() => dispatch('finish-spray'), 900);
    return () => window.clearTimeout(timeout);
  }, [s.spraying, onSpray]);
  useEffect(() => { if (s.cleared.length) onClear(); }, [s.cleared.length, onClear]);
  useEffect(() => { if (complete) mute(); }, [complete, mute]);

  const camera = Math.max(0, Math.min(STREET_END + 200 - 640, s.x - 168));
  const truckX = s.x - camera;
  const activeFire = FIRE_POSITIONS.findIndex((x, i) => !s.cleared.includes(i) && Math.abs(s.x - x) <= 180);
  const missed = FIRE_POSITIONS.some((x, i) => !s.cleared.includes(i) && s.x - x > 180);
  const reverse = s.direction === -1;
  const tip = complete ? ['Street rescue complete!', '시흥 출동 임무 완료!']
    : s.spraying !== null ? ['Spraying water…', '물을 뿌리고 있어요…']
    : s.notice === 'moving-spray' ? ['Stop first. Say “Stop!”', '먼저 “Stop!”이라고 말해요.']
    : s.notice === 'out-of-range' ? ['Get closer to the fire.', '불이 난 곳에 더 가까이 가요.']
    : s.direction && activeFire >= 0 ? ['Fire! Say “Stop!”', '불이 났어요! “Stop!”이라고 말해요.']
    : !s.direction && activeFire >= 0 ? ['Say “Water!”', '“Water!”라고 말해요.']
    : !reverse && missed ? ['You passed a fire. Say “Go back!”', '불을 지나쳤어요. “Go back!”이라고 말해요.']
    : s.direction ? ['Watch for smoke.', '연기가 보이는지 살펴봐요.']
    : s.notice === 'fire-out' ? ['Fire out! Say “Start!”', '불을 껐어요! “Start!”라고 말해요.']
    : ['Say “Start!”', '“Start!”라고 말해요.'];
  const sprayX = s.spraying !== null ? FIRE_POSITIONS[s.spraying] - camera : null;
  const nozzleX = truckX + 27;
  const waterPath = sprayX === null ? '' : `M${nozzleX} 261 Q${(nozzleX + sprayX) / 2} 162 ${sprayX} 240`;

  return (
    <section className="street-rescue" aria-label="Siheung Street Rescue" data-phase={complete ? 'complete' : s.spraying !== null ? 'spraying' : s.direction ? 'driving' : 'stopped'} data-distance={Math.round(s.x)} data-slow={slow}>
      <header className="rescue-top">
        <div><span className="rescue-kicker">119 · {korean ? '시흥 출동' : 'SIHEUNG DISPATCH'}</span><h2>Siheung Street Rescue</h2></div>
        <div className="rescue-top-actions">
          <button className="rescue-music" disabled={!sound} type="button" onClick={toggleMusic} aria-label="Music" aria-pressed={sound && music}>
            {sound && music ? <Music2 size={17} aria-hidden="true" /> : <VolumeX size={17} aria-hidden="true" />}
          </button>
          <button type="button" onClick={onExit}>{exitLabel}</button>
        </div>
      </header>
      <div className="rescue-art">
        <svg viewBox="0 0 640 340" role="img" aria-label="A 119 fire engine on the streets of Siheung">
          <defs>
            <linearGradient id="rescue-sky" x2="0" y2="1"><stop stopColor="#8bd0ee"/><stop offset="1" stopColor="#fff4cd"/></linearGradient>
            <linearGradient id="rescue-road" x2="0" y2="1"><stop stopColor="#576b82"/><stop offset="1" stopColor="#2f435c"/></linearGradient>
            <pattern id="rescue-lanes" width="88" height="8" patternUnits="userSpaceOnUse" x={-camera % 88}><path d="M6 4h43" stroke="#ffe4a1" strokeWidth="3" strokeLinecap="round"/></pattern>
          </defs>
          <path d="M0 0h640v250H0Z" fill="url(#rescue-sky)" />
          <circle cx="533" cy="56" r="26" fill="#fff4b0" />
          <path d="M48 67q1-12 17-12 1-20 28-17 12 3 15 15 27-6 32 14zm288-27q2-10 14-10 5-18 23-14 10 2 12 13 18-2 20 11Z" fill="#fff8e4" opacity=".8" />
          <Streets camera={camera} />
          <path d="M0 232h640v19H0Z" fill="#cbbea8" />
          <path d="M0 246h640v94H0Z" fill="url(#rescue-road)" />
          <path d="M0 249h640m-640 80h640" stroke="#efdfb9" strokeWidth="3" />
          <rect x="0" y="312" width="640" height="8" fill="url(#rescue-lanes)" />
          {FIRE_POSITIONS.map((x, i) => {
            if (s.cleared.includes(i) || x < camera - 60 || x > camera + 690) return null;
            return <g key={x} transform={`translate(${x - camera} 0)`}>
              <path d="M-25 249h50l-5 11h-40Z" fill="#41444c" />
              <g className={s.spraying === i ? 'rescue-steam' : 'rescue-smoke'} fill={s.spraying === i ? '#fff' : '#606579'}>
                <circle cx="-6" cy="216" r="17"/><circle cx="4" cy="190" r="20"/><circle cx="19" cy="165" r="19"/>
              </g>
              <g className={s.spraying === i ? 'rescue-flame rescue-flame--out' : 'rescue-flame'}>
                <path d="M0 255q-38 1-24-34l10 8q-4-25 16-49-3 22 13 33l5-9q24 48-20 51Z" fill="#e64927" />
                <path d="M2 255q-23 0-16-23l8 5q-2-13 9-24 1 15 11 17l4-4q9 29-16 29Z" fill="#ffae3f" />
                <path d="M3 254q-13-1-6-12l4 3 5-12q14 23-3 21Z" fill="#fff1a2" />
              </g>
            </g>;
          })}
          <g transform={`translate(${truckX} 308) scale(.45) translate(-165 -332)`}>
            <FireEngine driving={s.direction !== 0} />
          </g>
          {sprayX !== null && <g className="rescue-water" fill="none" strokeLinecap="round">
            <path d={waterPath} stroke="#296f9a" strokeWidth="9" opacity=".7" />
            <path d={waterPath} stroke="#69e8ff" strokeWidth="6" />
            <path d={waterPath} className="rescue-splash-dashes" stroke="#f3ffff" strokeWidth="3" strokeDasharray="7 9" />
          </g>}
        </svg>
        <span className="rescue-location">{complete ? 'All clear' : slow ? '◴ Slow motion' : reverse ? '◀ Reversing' : s.direction ? 'Driving ▶' : 'Stopped'}</span>
      </div>
      <footer className="rescue-footer">
        <div role="status"><strong>{tip[0]}</strong>{korean && <small lang="ko">{tip[1]}</small>}</div>
        <span className="rescue-count" aria-label={s.cleared.length + ' of 3 fires out'}>{s.cleared.length} / 3</span>
        {complete && <button type="button" onClick={() => { activate(); setHeard(''); dispatch('restart'); }}>Play again</button>}
      </footer>
      {!complete && <div className="rescue-controls">
        <button className="rescue-mic" type="button" aria-label={slow ? 'Cancel listening' : 'Tap to speak'} aria-pressed={slow} onClick={() => { activate(); if (status === 'off') start(); else mute(); }}>
          {slow ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
        </button>
        <span role="status" className="rescue-mic-state">{{ off: 'Tap to speak', starting: 'Getting the mic ready…', listening: 'Listening…' }[status]}</span>
        <div className="rescue-phrases" aria-label="Voice commands"><span>Start!</span><span>Stop!</span><span>Go back!</span><span>Water!</span></div>
        {error && <p role="alert" className="rescue-feedback">{error}</p>}
        {heard && <p className="rescue-feedback">Heard: “{heard}”{!parseRescueCommand(heard) ? ' · Try one of the four commands.' : ''}</p>}
        <button type="button" className="rescue-type-link" aria-expanded={typeOpen} onClick={() => { activate(); setTypeOpen(v => !v); }}>Type instead</button>
        {typeOpen && <form className="rescue-type-form" onSubmit={e => { e.preventDefault(); if (typed.trim()) onSpeech([typed.trim()]); setTyped(''); }}>
          <input aria-label="Type a rescue command" placeholder="e.g. Start" value={typed} onChange={e => setTyped(e.target.value)} />
          <button type="submit">Send</button>
        </form>}
      </div>}
    </section>
  );
}
