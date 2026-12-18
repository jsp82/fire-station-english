import React from 'react';
import { AnyVehicleType } from '../types/game';

interface ParkedVehicleSvgProps {
  type: AnyVehicleType;
  lightsOn: boolean;
}

/**
 * Detailed front-facing Korean 119 Fire Trucks (3 types) & Ambulances (3 types)
 * parked inside each lit garage bay behind its rolling shutter.
 */
export const ParkedVehicleSvg: React.FC<ParkedVehicleSvgProps> = ({
  type,
  lightsOn,
}) => {
  // 1. 펌프차 (Pump Fire Truck)
  if (type === 'pump') {
    return (
      <svg viewBox="0 0 180 170" className="parked-vehicle-svg" aria-hidden="true">
        <ellipse cx="90" cy="156" rx="68" ry="9" fill="#2A1D17" opacity="0.45" />
        <rect x="44" y="28" width="92" height="12" rx="5" fill="#334155" stroke="#1E293B" strokeWidth="2" />
        <rect x="47" y="29" width="36" height="10" rx="4" fill="#EF4444" className={lightsOn ? 'veh-flash-red' : ''} />
        <rect x="97" y="29" width="36" height="10" rx="4" fill="#3B82F6" className={lightsOn ? 'veh-flash-blue' : ''} />
        <rect x="81" y="16" width="18" height="12" rx="4" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
        <rect x="19" y="54" width="11" height="28" rx="4" fill="#334155" />
        <rect x="150" y="54" width="11" height="28" rx="4" fill="#334155" />
        <rect x="28" y="38" width="124" height="106" rx="14" fill="#DC2626" stroke="#7F1D1D" strokeWidth="3.5" />
        <rect x="38" y="48" width="104" height="40" rx="8" fill="#BAE6FD" stroke="#334155" strokeWidth="3" />
        <path d="M46 54 L66 82 M56 54 L76 82" stroke="#FFFFFF" strokeWidth="4" opacity="0.55" />
        <rect x="30" y="96" width="120" height="10" fill="#FFFFFF" />
        <circle cx="90" cy="101" r="10" fill="#FACC15" stroke="#991B1B" strokeWidth="2" />
        <text x="90" y="105" textAnchor="middle" fill="#991B1B" fontSize="9" fontWeight="800" fontFamily="Fredoka, sans-serif">119</text>
        <rect x="58" y="112" width="64" height="22" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="2" />
        <line x1="62" y1="119" x2="118" y2="119" stroke="#94A3B8" strokeWidth="2.5" />
        <line x1="62" y1="126" x2="118" y2="126" stroke="#94A3B8" strokeWidth="2.5" />
        <rect x="34" y="116" width="19" height="14" rx="4" fill={lightsOn ? '#FEF08A' : '#E2E8F0'} stroke="#475569" strokeWidth="2" className={lightsOn ? 'veh-headlight-glow' : ''} />
        <rect x="127" y="116" width="19" height="14" rx="4" fill={lightsOn ? '#FEF08A' : '#E2E8F0'} stroke="#475569" strokeWidth="2" className={lightsOn ? 'veh-headlight-glow' : ''} />
        <rect x="24" y="135" width="132" height="12" rx="4" fill="#CBD5E1" stroke="#475569" strokeWidth="2.5" />
        <rect x="36" y="144" width="24" height="16" rx="5" fill="#1F2937" />
        <rect x="120" y="144" width="24" height="16" rx="5" fill="#1F2937" />
      </svg>
    );
  }

  // 2. 고가사다리차 (Aerial Ladder Fire Truck)
  if (type === 'ladder') {
    return (
      <svg viewBox="0 0 180 170" className="parked-vehicle-svg" aria-hidden="true">
        <ellipse cx="90" cy="156" rx="68" ry="9" fill="#2A1D17" opacity="0.45" />
        <g>
          <rect x="64" y="4" width="52" height="38" rx="4" fill="#E2E8F0" stroke="#475569" strokeWidth="3" />
          <line x1="64" y1="14" x2="116" y2="14" stroke="#64748B" strokeWidth="3" />
          <line x1="64" y1="24" x2="116" y2="24" stroke="#64748B" strokeWidth="3" />
          <line x1="64" y1="34" x2="116" y2="34" stroke="#64748B" strokeWidth="3" />
          <line x1="74" y1="4" x2="74" y2="42" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="106" y1="4" x2="106" y2="42" stroke="#94A3B8" strokeWidth="2.5" />
          <rect x="68" y="7" width="44" height="8" rx="2" fill="#EF4444" opacity="0.85" />
        </g>
        <rect x="17" y="58" width="11" height="28" rx="4" fill="#334155" />
        <rect x="152" y="58" width="11" height="28" rx="4" fill="#334155" />
        <rect x="38" y="38" width="104" height="10" rx="4" fill="#334155" />
        <rect x="40" y="39" width="38" height="8" rx="3" fill="#EF4444" className={lightsOn ? 'veh-flash-red' : ''} />
        <rect x="102" y="39" width="38" height="8" rx="3" fill="#3B82F6" className={lightsOn ? 'veh-flash-blue' : ''} />
        <rect x="26" y="46" width="128" height="100" rx="12" fill="#C81E1E" stroke="#7F1D1D" strokeWidth="3.5" />
        <rect x="36" y="55" width="108" height="36" rx="7" fill="#BAE6FD" stroke="#334155" strokeWidth="3" />
        <path d="M44 60 L62 86" stroke="#FFFFFF" strokeWidth="4" opacity="0.55" />
        <rect x="28" y="96" width="124" height="11" fill="#FDE047" />
        <rect x="28" y="100" width="124" height="4" fill="#FFFFFF" />
        <rect x="58" y="112" width="64" height="22" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="2" />
        <line x1="62" y1="123" x2="118" y2="123" stroke="#94A3B8" strokeWidth="3" />
        <rect x="32" y="116" width="20" height="14" rx="4" fill={lightsOn ? '#FEF08A' : '#E2E8F0'} stroke="#475569" strokeWidth="2" className={lightsOn ? 'veh-headlight-glow' : ''} />
        <rect x="128" y="116" width="20" height="14" rx="4" fill={lightsOn ? '#FEF08A' : '#E2E8F0'} stroke="#475569" strokeWidth="2" className={lightsOn ? 'veh-headlight-glow' : ''} />
        <rect x="22" y="136" width="136" height="11" rx="4" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" />
        <rect x="34" y="145" width="25" height="15" rx="5" fill="#1F2937" />
        <rect x="121" y="145" width="25" height="15" rx="5" fill="#1F2937" />
      </svg>
    );
  }

  // 3. 물탱크차 (Water Tanker Truck)
  if (type === 'tanker') {
    return (
      <svg viewBox="0 0 180 170" className="parked-vehicle-svg" aria-hidden="true">
        <ellipse cx="90" cy="156" rx="68" ry="9" fill="#2A1D17" opacity="0.45" />
        <path d="M34 44 C34 10 146 10 146 44 Z" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="3" />
        <path d="M52 24 Q90 16 128 24" stroke="#FCA5A5" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
        <circle cx="90" cy="27" r="7" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="46" y="34" width="88" height="10" rx="4" fill="#334155" />
        <rect x="49" y="35" width="34" height="8" rx="3" fill="#EF4444" className={lightsOn ? 'veh-flash-red' : ''} />
        <rect x="97" y="35" width="34" height="8" rx="3" fill="#3B82F6" className={lightsOn ? 'veh-flash-blue' : ''} />
        <rect x="19" y="56" width="11" height="26" rx="4" fill="#334155" />
        <rect x="150" y="56" width="11" height="26" rx="4" fill="#334155" />
        <rect x="28" y="42" width="124" height="103" rx="14" fill="#DC2626" stroke="#7F1D1D" strokeWidth="3.5" />
        <rect x="38" y="52" width="104" height="38" rx="8" fill="#BAE6FD" stroke="#334155" strokeWidth="3" />
        <rect x="30" y="96" width="120" height="11" fill="#E0F2FE" />
        <rect x="30" y="101" width="120" height="4" fill="#0284C7" />
        <rect x="58" y="113" width="64" height="21" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="2" />
        <rect x="34" y="116" width="19" height="14" rx="4" fill={lightsOn ? '#FEF08A' : '#E2E8F0'} stroke="#475569" strokeWidth="2" className={lightsOn ? 'veh-headlight-glow' : ''} />
        <rect x="127" y="116" width="19" height="14" rx="4" fill={lightsOn ? '#FEF08A' : '#E2E8F0'} stroke="#475569" strokeWidth="2" className={lightsOn ? 'veh-headlight-glow' : ''} />
        <rect x="24" y="135" width="132" height="11" rx="4" fill="#CBD5E1" stroke="#475569" strokeWidth="2.5" />
        <rect x="36" y="144" width="24" height="16" rx="5" fill="#1F2937" />
        <rect x="120" y="144" width="24" height="16" rx="5" fill="#1F2937" />
      </svg>
    );
  }

  // 4. 특수 음압 구급차 (Special High-Roof ICU Ambulance)
  if (type === 'special') {
    return (
      <svg viewBox="0 0 180 170" className="parked-vehicle-svg" aria-hidden="true">
        <ellipse cx="90" cy="156" rx="64" ry="9" fill="#2A1D17" opacity="0.4" />
        <path d="M40 50 C42 20 138 20 140 50 Z" fill="#F8FAFC" stroke="#475569" strokeWidth="3" />
        <rect x="54" y="25" width="26" height="10" rx="4" fill="#EF4444" className={lightsOn ? 'veh-flash-red' : ''} />
        <rect x="100" y="25" width="26" height="10" rx="4" fill="#2563EB" className={lightsOn ? 'veh-flash-blue' : ''} />
        <text x="90" y="45" textAnchor="middle" fill="#DC2626" fontSize="12" fontWeight="800" fontFamily="Fredoka, sans-serif">119</text>
        <rect x="24" y="72" width="10" height="20" rx="4" fill="#334155" />
        <rect x="146" y="72" width="10" height="20" rx="4" fill="#334155" />
        <rect x="34" y="48" width="112" height="98" rx="16" fill="#FFFFFF" stroke="#475569" strokeWidth="3.2" />
        <path d="M46 58 H134 L138 92 H42 Z" fill="#BFDBFE" stroke="#334155" strokeWidth="2.8" strokeLinejoin="round" />
        <rect x="36" y="98" width="108" height="8" fill="#EF4444" />
        <rect x="36" y="106" width="108" height="8" fill="#0284C7" />
        <rect x="64" y="118" width="52" height="16" rx="5" fill="#1E293B" />
        <rect x="40" y="119" width="18" height="13" rx="4" fill={lightsOn ? '#FEF08A' : '#E2E8F0'} stroke="#475569" strokeWidth="2" className={lightsOn ? 'veh-headlight-glow' : ''} />
        <rect x="122" y="119" width="18" height="13" rx="4" fill={lightsOn ? '#FEF08A' : '#E2E8F0'} stroke="#475569" strokeWidth="2" className={lightsOn ? 'veh-headlight-glow' : ''} />
        <rect x="32" y="135" width="116" height="12" rx="5" fill="#0284C7" stroke="#0C4A6E" strokeWidth="2.5" />
        <rect x="44" y="145" width="22" height="14" rx="5" fill="#1F2937" />
        <rect x="114" y="145" width="22" height="14" rx="5" fill="#1F2937" />
      </svg>
    );
  }

  // 5. 신속 출동 구급차 (Rapid Orange-Stripe Rescue Ambulance)
  if (type === 'rapid') {
    return (
      <svg viewBox="0 0 180 170" className="parked-vehicle-svg" aria-hidden="true">
        <ellipse cx="90" cy="156" rx="62" ry="9" fill="#2A1D17" opacity="0.4" />
        <rect x="52" y="44" width="76" height="12" rx="5" fill="#334155" />
        <rect x="55" y="45" width="30" height="10" rx="4" fill="#F97316" className={lightsOn ? 'veh-flash-red' : ''} />
        <rect x="95" y="45" width="30" height="10" rx="4" fill="#3B82F6" className={lightsOn ? 'veh-flash-blue' : ''} />
        <rect x="25" y="76" width="10" height="18" rx="4" fill="#334155" />
        <rect x="145" y="76" width="10" height="18" rx="4" fill="#334155" />
        <rect x="35" y="54" width="110" height="92" rx="16" fill="#FFFFFF" stroke="#7C2D12" strokeWidth="3.2" />
        <path d="M47 64 H133 L137 95 H43 Z" fill="#BAE6FD" stroke="#334155" strokeWidth="2.8" strokeLinejoin="round" />
        <rect x="37" y="100" width="106" height="12" fill="#F97316" />
        <rect x="37" y="104" width="106" height="4" fill="#FEF08A" />
        <rect x="65" y="117" width="50" height="16" rx="5" fill="#1E293B" />
        <rect x="41" y="118" width="18" height="13" rx="4" fill={lightsOn ? '#FEF08A' : '#E2E8F0'} stroke="#475569" strokeWidth="2" className={lightsOn ? 'veh-headlight-glow' : ''} />
        <rect x="121" y="118" width="18" height="13" rx="4" fill={lightsOn ? '#FEF08A' : '#E2E8F0'} stroke="#475569" strokeWidth="2" className={lightsOn ? 'veh-headlight-glow' : ''} />
        <rect x="33" y="135" width="114" height="12" rx="5" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.5" />
        <rect x="45" y="145" width="22" height="14" rx="5" fill="#1F2937" />
        <rect x="113" y="145" width="22" height="14" rx="5" fill="#1F2937" />
      </svg>
    );
  }

  // 6. 일반 119 구급차 (Standard White & Red 119 Ambulance)
  return (
    <svg viewBox="0 0 180 170" className="parked-vehicle-svg" aria-hidden="true">
      <ellipse cx="90" cy="156" rx="64" ry="9" fill="#2A1D17" opacity="0.4" />
      <path d="M44 52 C46 28 134 28 136 52 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="3" />
      <rect x="52" y="34" width="26" height="10" rx="4" fill="#EF4444" className={lightsOn ? 'veh-flash-red' : ''} />
      <rect x="102" y="34" width="26" height="10" rx="4" fill="#EF4444" className={lightsOn ? 'veh-flash-blue' : ''} />
      <text x="90" y="48" textAnchor="middle" fill="#DC2626" fontSize="11" fontWeight="800" fontFamily="Fredoka, sans-serif">119</text>
      <rect x="25" y="74" width="10" height="18" rx="4" fill="#334155" />
      <rect x="145" y="74" width="10" height="18" rx="4" fill="#334155" />
      <rect x="35" y="50" width="110" height="96" rx="16" fill="#FFFFFF" stroke="#475569" strokeWidth="3.2" />
      <path d="M47 60 H133 L137 94 H43 Z" fill="#BAE6FD" stroke="#334155" strokeWidth="2.8" strokeLinejoin="round" />
      <rect x="37" y="100" width="106" height="11" fill="#EF4444" />
      <rect x="65" y="117" width="50" height="16" rx="5" fill="#1E293B" />
      <rect x="41" y="118" width="18" height="13" rx="4" fill={lightsOn ? '#FEF08A' : '#E2E8F0'} stroke="#475569" strokeWidth="2" className={lightsOn ? 'veh-headlight-glow' : ''} />
      <rect x="121" y="118" width="18" height="13" rx="4" fill={lightsOn ? '#FEF08A' : '#E2E8F0'} stroke="#475569" strokeWidth="2" className={lightsOn ? 'veh-headlight-glow' : ''} />
      <rect x="33" y="135" width="114" height="12" rx="5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
      <rect x="45" y="145" width="22" height="14" rx="5" fill="#1F2937" />
      <rect x="113" y="145" width="22" height="14" rx="5" fill="#1F2937" />
    </svg>
  );
};
