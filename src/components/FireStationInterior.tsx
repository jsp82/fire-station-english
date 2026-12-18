import React from 'react';

interface FireStationInteriorProps {
  stationNameKo: string;
  stationNameEn: string;
  firefighterTalking: boolean;
  firefighterWaving: boolean;
  highFiveActive: boolean;
}

/**
 * Warm Studio Ghibli watercolor-styled Korean 119 Fire Station interior
 * featuring a friendly animated Korean 119 Firefighter welcoming the child!
 */
export const FireStationInterior: React.FC<FireStationInteriorProps> = ({
  stationNameKo,
  stationNameEn,
  firefighterTalking,
  firefighterWaving,
  highFiveActive,
}) => {
  return (
    <div className="station-interior-scene" aria-label="Inside the Fire Station">
      <svg
        viewBox="0 0 1280 720"
        className="interior-svg"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDF3DF" />
            <stop offset="100%" stopColor="#F2DFBE" />
          </linearGradient>
          <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E6C9A2" />
            <stop offset="100%" stopColor="#C9A479" />
          </linearGradient>
          <linearGradient id="skyWinGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8FD0F7" />
            <stop offset="100%" stopColor="#DFF4FF" />
          </linearGradient>
          <linearGradient id="poleGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#C28A28" />
            <stop offset="40%" stopColor="#FCE18A" />
            <stop offset="75%" stopColor="#D69E2E" />
            <stop offset="100%" stopColor="#8A5A12" />
          </linearGradient>
          <linearGradient id="sunBeam" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFFBEB" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Warm Painted Wall */}
        <rect x="0" y="0" width="1280" height="490" fill="url(#wallGrad)" />

        {/* Cozy Brick Wainscoting Accent */}
        <rect x="0" y="385" width="1280" height="108" fill="#D58667" opacity="0.55" />
        <line x1="0" y1="385" x2="1280" y2="385" stroke="#8C533B" strokeWidth="5" />

        {/* Warm Sunlit Wooden/Tile Station Floor */}
        <rect x="0" y="490" width="1280" height="230" fill="url(#floorGrad)" />
        <line x1="0" y1="490" x2="1280" y2="490" stroke="#8A6341" strokeWidth="4" />
        {/* Floor Perspective Tile Lines */}
        <g stroke="#B48C61" strokeWidth="2" opacity="0.45">
          <line x1="220" y1="490" x2="80" y2="720" />
          <line x1="460" y1="490" x2="390" y2="720" />
          <line x1="700" y1="490" x2="730" y2="720" />
          <line x1="940" y1="490" x2="1060" y2="720" />
          <line x1="0" y1="560" x2="1280" y2="560" />
          <line x1="0" y1="640" x2="1280" y2="640" />
        </g>

        {/* Big Sunny Window (Right) */}
        <g transform="translate(860, 72)">
          <rect
            x="0"
            y="0"
            width="320"
            height="220"
            rx="14"
            fill="url(#skyWinGrad)"
            stroke="#7C5336"
            strokeWidth="8"
          />
          {/* Fluffy Watercolor Clouds */}
          <ellipse cx="90" cy="85" rx="52" ry="26" fill="#FFFFFF" opacity="0.9" />
          <ellipse cx="128" cy="78" rx="36" ry="22" fill="#FFFFFF" opacity="0.9" />
          <ellipse cx="240" cy="105" rx="46" ry="22" fill="#FFFFFF" opacity="0.85" />
          {/* Soft Green Trees Outside */}
          <circle cx="55" cy="195" r="45" fill="#77B86C" />
          <circle cx="115" cy="205" r="40" fill="#64A35C" />
          <circle cx="275" cy="195" r="50" fill="#77B86C" />
          {/* Window Frame Cross */}
          <line x1="160" y1="0" x2="160" y2="220" stroke="#7C5336" strokeWidth="7" />
          <line x1="0" y1="115" x2="320" y2="115" stroke="#7C5336" strokeWidth="7" />
          <rect x="-12" y="216" width="344" height="16" rx="5" fill="#C99A6B" stroke="#7C5336" strokeWidth="4" />
        </g>

        {/* Diagonal Soft Sunlight */}
        <polygon points="860,72 1180,72 950,720 420,720" fill="url(#sunBeam)" />

        {/* Brass Fire Pole (Far Left) */}
        <rect x="76" y="0" width="28" height="545" fill="url(#poleGrad)" stroke="#7A4F12" strokeWidth="3" />
        <ellipse cx="90" cy="545" rx="34" ry="11" fill="#A67547" stroke="#6E4926" strokeWidth="3" />

        {/* Cozy Wooden Gear Rack & Red Helmets (Left Wall) */}
        <g transform="translate(155, 118)">
          <rect x="0" y="0" width="245" height="270" rx="12" fill="#C99666" stroke="#6E4926" strokeWidth="5" />
          <rect x="14" y="16" width="217" height="238" rx="8" fill="#E3B98A" />
          {/* Top Shelf */}
          <rect x="14" y="96" width="217" height="14" fill="#9E6B3E" stroke="#6E4926" strokeWidth="3" />
          {/* 3 Shiny Red 119 Helmets on Shelf */}
          {[55, 122, 189].map((hx, i) => (
            <g key={i} transform={`translate(${hx}, 62)`}>
              <path d="M-24 26 C-24 -2 24 -2 24 26 Z" fill="#D93D38" stroke="#6E201C" strokeWidth="3" />
              <ellipse cx="0" cy="27" rx="30" ry="6" fill="#B92C27" stroke="#6E201C" strokeWidth="2.5" />
              <rect x="-8" y="8" width="16" height="14" rx="3" fill="#F8D254" stroke="#855814" strokeWidth="2" />
            </g>
          ))}
          {/* Hanging Yellow Firefighter Turnout Coats */}
          {[68, 175].map((cx, i) => (
            <g key={i} transform={`translate(${cx}, 126)`}>
              <path
                d="M-32 10 L-12 0 H12 L32 10 L38 112 H-38 Z"
                fill="#EAB308"
                stroke="#7A5612"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <rect x="-34" y="64" width="68" height="11" fill="#F8FAFC" opacity="0.85" />
              <rect x="-35" y="90" width="70" height="11" fill="#F8FAFC" opacity="0.85" />
            </g>
          ))}
        </g>

        {/* Station Wall Plaque + 119 Dispatch Board (Center Wall) */}
        <g transform="translate(465, 62)">
          {/* Station Name Sign inside office */}
          <rect x="0" y="0" width="330" height="66" rx="14" fill="#FFFDF8" stroke="#C93B32" strokeWidth="5" />
          <rect x="14" y="14" width="44" height="38" rx="9" fill="#D93D38" />
          <text
            x="36"
            y="40"
            textAnchor="middle"
            fill="#FEF08A"
            fontSize="19"
            fontWeight="800"
            fontFamily="Fredoka, sans-serif"
          >
            119
          </text>
          <text
            x="192"
            y="36"
            textAnchor="middle"
            fill="#2E2018"
            fontSize="24"
            fontWeight="700"
            fontFamily="Jua, sans-serif"
          >
            {stationNameKo}
          </text>
          <text
            x="192"
            y="55"
            textAnchor="middle"
            fill="#7A6252"
            fontSize="12"
            fontWeight="700"
            fontFamily="Fredoka, sans-serif"
          >
            {stationNameEn}
          </text>

          {/* 119 Korea Safety Map Board */}
          <rect x="18" y="88" width="294" height="168" rx="12" fill="#E8F4F8" stroke="#7A5A3E" strokeWidth="5" />
          <path
            d="M125 112 C145 104 176 116 184 142 C192 168 206 188 192 215 C176 238 140 242 128 220 C118 198 110 176 118 152 Z"
            fill="#88C680"
            stroke="#4E8547"
            strokeWidth="3"
          />
          {/* Cute glowing 119 station dots */}
          <circle cx="145" cy="146" r="6" fill="#EF4444" stroke="#FFF" strokeWidth="2" />
          <circle cx="136" cy="155" r="6" fill="#EF4444" stroke="#FFF" strokeWidth="2" />
          <circle cx="176" cy="186" r="6" fill="#EF4444" stroke="#FFF" strokeWidth="2" />
          <text
            x="165"
            y="246"
            textAnchor="middle"
            fill="#476675"
            fontSize="13"
            fontWeight="700"
            fontFamily="Fredoka, sans-serif"
          >
            KOREA 119 SAFETY MAP
          </text>
        </g>

        {/* Friendly Potted Plant on Right */}
        <g transform="translate(1110, 385)">
          <path d="M18 65 H72 L64 115 H26 Z" fill="#C97352" stroke="#6E3B26" strokeWidth="3.5" />
          <path d="M45 65 Q20 20 12 45" stroke="#53914B" strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M45 65 Q45 5 55 30" stroke="#66AB5C" strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M45 65 Q78 18 84 48" stroke="#53914B" strokeWidth="10" strokeLinecap="round" fill="none" />
        </g>

        {/* ==================== FRIENDLY KOREAN 119 FIREFIGHTER ==================== */}
        <g
          transform="translate(475, 252)"
          className={firefighterWaving ? 'ff-wave-group' : 'ff-idle-group'}
        >
          {/* Soft Ground Shadow */}
          <ellipse cx="95" cy="348" rx="68" ry="15" fill="#6E4C2E" opacity="0.28" />

          {/* Navy 119 Rescue Pants & Boots */}
          <rect x="64" y="242" width="28" height="86" rx="10" fill="#2A4066" stroke="#221914" strokeWidth="3.5" />
          <rect x="98" y="242" width="28" height="86" rx="10" fill="#2A4066" stroke="#221914" strokeWidth="3.5" />
          {/* Reflective silver ankle bands */}
          <rect x="65" y="294" width="26" height="9" fill="#E2E8F0" />
          <rect x="99" y="294" width="26" height="9" fill="#E2E8F0" />
          {/* Rescue Boots */}
          <path d="M58 320 H94 C98 320 98 342 90 344 H58 C52 344 52 320 58 320 Z" fill="#3B2E2A" stroke="#221914" strokeWidth="3.5" />
          <path d="M96 320 H134 C140 320 140 342 132 344 H96 C92 344 92 320 96 320 Z" fill="#3B2E2A" stroke="#221914" strokeWidth="3.5" />

          {/* Left Arm Holding Red Firefighter Helmet */}
          <path d="M54 146 Q26 178 36 218" stroke="#EA6B35" strokeWidth="26" strokeLinecap="round" fill="none" />
          <path d="M54 146 Q26 178 36 218" stroke="#5E2D16" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.5" />
          <circle cx="38" cy="224" r="13" fill="#FAD7B9" stroke="#5A3B28" strokeWidth="3" />
          {/* Red Helmet tucked neatly under left arm */}
          <g transform="translate(32, 212) rotate(-14)">
            <path d="M-28 16 C-28 -18 28 -18 28 16 Z" fill="#D93D38" stroke="#6E201C" strokeWidth="3" />
            <ellipse cx="0" cy="18" rx="34" ry="7" fill="#B92C27" stroke="#6E201C" strokeWidth="2.5" />
            <rect x="-8" y="-2" width="16" height="14" rx="3" fill="#F8D254" stroke="#855814" strokeWidth="2" />
          </g>

          {/* Right Arm (Waving Hello or High-Five!) */}
          <g
            className={
              highFiveActive
                ? 'ff-arm-highfive'
                : firefighterWaving
                  ? 'ff-arm-wave'
                  : ''
            }
            style={{ transformOrigin: '132px 148px' }}
          >
            <path
              d={
                highFiveActive
                  ? 'M134 150 Q176 134 198 110'
                  : 'M134 150 Q172 126 176 86'
              }
              stroke="#EA6B35"
              strokeWidth="26"
              strokeLinecap="round"
              fill="none"
            />
            <circle
              cx={highFiveActive ? 202 : 176}
              cy={highFiveActive ? 104 : 80}
              r="14"
              fill="#FAD7B9"
              stroke="#5A3B28"
              strokeWidth="3"
            />
          </g>

          {/* Korean 119 Safety Orange Rescue Jacket */}
          <path
            d="M52 134 C52 118 138 118 138 134 L142 252 C142 258 48 258 48 252 Z"
            fill="#EE6D34"
            stroke="#5E2D16"
            strokeWidth="3.5"
          />
          {/* Navy Collar & Center Zip */}
          <path d="M74 124 L95 148 L116 124" fill="#2A4066" stroke="#1E2D47" strokeWidth="3" />
          <line x1="95" y1="146" x2="95" y2="254" stroke="#8C3D1B" strokeWidth="3" />
          {/* Silver/Yellow 119 Reflective Safety Stripes */}
          <rect x="50" y="198" width="90" height="14" fill="#FDE047" opacity="0.92" />
          <rect x="50" y="202" width="90" height="6" fill="#FFFFFF" />
          <rect x="50" y="226" width="90" height="12" fill="#FDE047" opacity="0.92" />
          {/* 119 Chest Badge */}
          <rect x="106" y="152" width="26" height="20" rx="5" fill="#2A4066" stroke="#F8D254" strokeWidth="2" />
          <text x="119" y="166" textAnchor="middle" fill="#FEF08A" fontSize="11" fontWeight="800" fontFamily="Fredoka, sans-serif">
            119
          </text>

          {/* Warm Smiling Firefighter Head */}
          <rect x="83" y="102" width="24" height="22" rx="8" fill="#F3C7A4" />
          <circle cx="56" cy="74" r="9" fill="#FAD7B9" stroke="#5A3B28" strokeWidth="3" />
          <circle cx="134" cy="74" r="9" fill="#FAD7B9" stroke="#5A3B28" strokeWidth="3" />
          <circle cx="95" cy="70" r="39" fill="#FBE0C4" stroke="#5A3B28" strokeWidth="3.2" />

          {/* Neat Dark Brown Hair + Navy 119 Cap */}
          <path
            d="M55 64 C56 32 134 32 135 64 C126 52 114 48 95 48 C76 48 64 52 55 64 Z"
            fill="#432B1E"
            stroke="#2B1A11"
            strokeWidth="2.8"
          />
          {/* Navy Korean 119 Firefighter Cap */}
          <path d="M56 50 C58 20 132 20 134 50 Z" fill="#2A4066" stroke="#18263E" strokeWidth="3" />
          <path d="M50 50 Q95 40 140 50 Q135 58 95 55 Q55 58 50 50 Z" fill="#1E304F" stroke="#18263E" strokeWidth="2.5" />
          <circle cx="95" cy="36" r="7" fill="#F8D254" stroke="#855814" strokeWidth="2" />

          {/* Kind Smiling Eyes & Cheeks */}
          <ellipse cx="70" cy="82" rx="7" ry="4" fill="#F7A1A8" opacity="0.65" />
          <ellipse cx="120" cy="82" rx="7" ry="4" fill="#F7A1A8" opacity="0.65" />
          <circle cx="80" cy="72" r="5" fill="#2E1C13" />
          <circle cx="78.5" cy="70" r="1.8" fill="#FFFFFF" />
          <circle cx="110" cy="72" r="5" fill="#2E1C13" />
          <circle cx="108.5" cy="70" r="1.8" fill="#FFFFFF" />
          <path d="M72 60 Q80 56 88 60" stroke="#432B1E" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M102 60 Q110 56 118 60" stroke="#432B1E" strokeWidth="2.8" strokeLinecap="round" fill="none" />

          {/* Warm Smile (animates when firefighter speaks English!) */}
          {firefighterTalking ? (
            <ellipse
              cx="95"
              cy="90"
              rx="9"
              ry="6.5"
              fill="#B93832"
              stroke="#5A3B28"
              strokeWidth="2.4"
              className="boy-mouth-talking"
            />
          ) : (
            <path
              d="M82 87 Q95 98 108 87"
              stroke="#5A3B28"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
          )}
        </g>
      </svg>
    </div>
  );
};
