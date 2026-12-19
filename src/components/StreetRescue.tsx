import React, { forwardRef, useEffect, useImperativeHandle, useReducer } from 'react';
import './StreetRescue.css';

const stops = [
  { en: 'School street', ko: '학교 앞', sign: '초등학교', building: '#f4c276', trim: '#a84f43', fire: '#b84022' },
  { en: 'Market corner', ko: '시장 골목', sign: '동네 시장', building: '#e5a6a5', trim: '#693c59', fire: '#d35318' },
  { en: 'Park entrance', ko: '공원 입구', sign: '시흥 공원', building: '#a9c58d', trim: '#376b59', fire: '#b84022' },
] as const;

type State = { stop: number; phase: 'driving' | 'ready' | 'spraying' | 'clear' | 'complete' };
const initial: State = { stop: 0, phase: 'driving' };
function advance(s: State, action: 'tick' | 'spray' | 'restart'): State {
  if (action === 'restart') return initial;
  if (action === 'spray') return s.phase === 'ready' ? { ...s, phase: 'spraying' } : s;
  if (s.phase === 'driving') return { ...s, phase: 'ready' };
  if (s.phase === 'spraying') return { ...s, phase: 'clear' };
  if (s.phase === 'clear') return s.stop === stops.length - 1
    ? { ...s, phase: 'complete' }
    : { stop: s.stop + 1, phase: 'driving' };
  return s;
}

export interface StreetRescueControls { spray: () => void }
interface Props { onExit: () => void; korean: boolean; onSpray: () => void; onClear: () => void }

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

function Town({ stop }: { stop: number }) {
  const item = stops[stop];
  return (
    <g>
      <path d="M0 194Q90 82 167 142q46-72 166-18 77-85 161 6 63-51 146 15v98H0Z" fill="#a5cebf" />
      <path d="M0 193q80-68 137-9 75-54 131 2 61-50 131-19 60-65 124 5 70-43 117 9v60H0Z" fill="#78ad9f" />
      {Array.from({ length: 11 }, (_, i) => {
        const x = i * 62 - 7, y = 162 - ((i * 19 + stop * 23) % 56);
        return <g key={i}><rect x={x} y={y} width="42" height={226-y} rx="2" fill={i % 2 ? '#81a6b2' : '#99b8bf'} />
          <path d={'M'+(x+9)+' '+(y+16)+'h7m9 0h6m-22 14h7m9 0h6m-22 14h7m9 0h6'} stroke="#d7e4d6" strokeWidth="4" /></g>;
      })}
      <path d="M0 222h640v29H0Z" fill="#c9b9a1" />
      <path d="M0 243h640" stroke="#f2dfba" strokeWidth="5" />
      <g className="rescue-houses">
        <rect x="301" y="144" width="130" height="90" rx="3" fill={item.building} stroke={item.trim} strokeWidth="4" />
        <path d="M284 150l82-36 81 36Z" fill={item.trim} stroke="#42445d" strokeWidth="3" strokeLinejoin="round" />
        <rect x="320" y="162" width="92" height="25" rx="5" fill="#fffae2" />
        <text x="366" y="179" textAnchor="middle" fontSize="15" fill="#253f56" fontWeight="800">{item.sign}</text>
        <path d="M316 196h31v23h-31Zm71 0h32v23h-32Z" fill="#a4d8db" stroke={item.trim} strokeWidth="3" />
        <path d="M357 232v-31h21v31" fill={item.trim} />
        <g fill="#5a9472" stroke="#426e67" strokeWidth="2"><path d="M166 232v-38m398 38v-44" strokeWidth="5" />
          <path d="M143 197q-8-13 6-16-1-17 13-19 13-12 26 4 15 6 10 22-1 16-22 15Z" />
          <path d="M545 198q-14-18-1-26 5-10 16-13 15-7 24 8 14 2 15 17-1 19-25 22Z" /></g>
        <path d="M458 234v-60m0 3h17l6 6" fill="none" stroke="#435471" strokeWidth="4" strokeLinecap="round" />
        <circle cx="482" cy="185" r="5" fill="#ffedad" />
      </g>
    </g>
  );
}

export const StreetRescue = forwardRef<StreetRescueControls, Props>(function StreetRescue({ onExit, korean, onSpray, onClear }, ref) {
  const [state, dispatch] = useReducer(advance, initial);
  const { stop, phase } = state;
  useImperativeHandle(ref, () => ({ spray: () => dispatch('spray') }), []);
  useEffect(() => {
    const duration = { driving: 2600, ready: 0, spraying: 920, clear: 1250, complete: 0 }[phase];
    if (!duration) return;
    const timer = window.setTimeout(() => dispatch('tick'), duration);
    return () => window.clearTimeout(timer);
  }, [phase, stop]);
  useEffect(() => { if (phase === 'spraying') onSpray(); }, [phase, onSpray]);
  useEffect(() => { if (phase === 'clear') onClear(); }, [phase, onClear]);
  const cleared = stop + (phase === 'clear' || phase === 'complete' ? 1 : 0);
  const message = {
    driving: ['Driving to the next fire…', '불이 난 곳으로 출동 중…'],
    ready: ['Fire spotted! Say “Spray water!”', '불이 났어요! “Spray water!”라고 말해 보세요.'],
    spraying: ['Spraying water…', '물을 뿌리고 있어요…'],
    clear: ['Fire out! Nice work!', '불을 껐어요! 잘했어요!'],
    complete: ['Street rescue complete!', '시흥 출동 임무 완료!'],
  }[phase];
  return (
    <section className="street-rescue" aria-label="Siheung Street Rescue" data-phase={phase}>
      <header className="rescue-top">
        <div><span className="rescue-kicker">119 · {korean ? '시흥 출동' : 'SIHEUNG DISPATCH'}</span><h2>Siheung Street Rescue</h2></div>
        <button type="button" onClick={onExit}>Back to truck</button>
      </header>
      <div className="rescue-art">
        <svg viewBox="0 0 640 361" role="img" aria-label={phase === 'ready' ? 'Fire engine stopped by a fire' : phase === 'spraying' ? 'Fire engine spraying water at the fire' : 'A 119 fire engine on a street in Siheung'}>
          <defs>
            <linearGradient id="rescue-sky" x2="0" y2="1"><stop stopColor="#88d6ed"/><stop offset="1" stopColor="#ffebc1"/></linearGradient>
            <linearGradient id="rescue-road" x2="0" y2="1"><stop stopColor="#4c5c70"/><stop offset="1" stopColor="#283a53"/></linearGradient>
            <pattern id="rescue-lanes" width="128" height="12" patternUnits="userSpaceOnUse"><path d="M8 6h67" stroke="#fbe5a6" strokeWidth="5" strokeLinecap="round"/></pattern>
          </defs>
          <path d="M0 0h640v244H0Z" fill="url(#rescue-sky)" />
          <circle cx="525" cy="81" r="38" fill="#fff1a2" />
          <path d="M48 82q1-12 17-12 1-20 28-17 12 3 15 15 27-6 32 14zm288-31q2-10 14-10 5-18 23-14 10 2 12 13 18-2 20 11Z" fill="#fff8e4" opacity=".87" />
          <Town stop={stop} />
          <path d="M0 246h640v115H0Z" fill="url(#rescue-road)" />
          <g className={phase === 'driving' ? 'rescue-lanes--moving' : undefined}>
            <rect x="-128" y="328" width="896" height="12" fill="url(#rescue-lanes)" />
          </g>
          <path d="M0 350h640" stroke="#e1d6af" strokeWidth="4" opacity=".8" />
          {phase !== 'complete' && <g className={phase === 'driving' ? 'rescue-target rescue-target--arrive' : 'rescue-target'}>
            <ellipse cx="478" cy="276" rx="44" ry="9" fill="#162338" opacity=".28" />
            <path d="m450 256 5 18h46l5-18Z" fill="#464d57" stroke="#313d4a" strokeWidth="3" />
            {(phase === 'driving' || phase === 'ready' || phase === 'spraying') && (
              <g className={phase === 'spraying' ? 'rescue-flame rescue-flame--out' : 'rescue-flame'}>
                <path d="M477 270q-37-3-26-32 8 6 13 7-11-30 13-51-3 21 13 31 5-6 5-14 19 23 14 37-4 20-32 22Z" fill={stops[stop].fire}/>
                <path d="M481 269q-25 0-23-20 7 6 12 3-2-19 10-25 0 13 10 17 7-4 8-8 9 26-17 33Z" fill="#ff9e38"/>
                <path d="M483 267q-12-2-10-11 1 3 5 2 2-8 5-10 1 7 6 10 4 7-6 9Z" fill="#fff3a7"/>
              </g>
            )}
            {(phase === 'spraying' || phase === 'clear') && <g className="rescue-steam" fill="#f2f8ed">
              <circle cx="473" cy="231" r="12"/><circle cx="488" cy="217" r="15"/><circle cx="476" cy="202" r="10"/>
            </g>}
          </g>}
          <FireEngine driving={phase === 'driving'} />
          {phase === 'spraying' && <g className="rescue-water" fill="none" strokeLinecap="round">
            <path d="M225 200Q331 101 477 246" stroke="#26658d" strokeWidth="13" opacity=".65" />
            <path d="M225 200Q331 101 477 246" stroke="#55e7ff" strokeWidth="9" />
            <path className="rescue-splash-dashes" d="M225 200Q331 101 477 246M477 247q13-18 28-15m-27 17q12 8 23 4m-24-5q-17-19-29-15" stroke="#efffff" strokeWidth="4" strokeDasharray="9 11" />
          </g>}
        </svg>
        <span className="rescue-location">{stops[stop].en}{korean && ' · ' + stops[stop].ko}</span>
      </div>
      <footer className="rescue-footer">
        <div role="status" aria-live="polite"><strong>{message[0]}</strong>{korean && <small lang="ko">{message[1]}</small>}</div>
        <span className="rescue-count" aria-label={cleared + ' of 3 fires out'}>{cleared} / 3</span>
        {phase === 'complete' && <button type="button" onClick={() => dispatch('restart')}>Play again</button>}
      </footer>
    </section>
  );
});

