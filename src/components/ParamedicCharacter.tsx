import React from 'react';

interface ParamedicCharacterProps {
  isTalking: boolean;
  isWaving: boolean;
}

/**
 * Warm Studio Ghibli watercolor-styled Korean 119 Paramedic (구급대원)
 * stands warmly alongside the Firefighter inside the Fire Station!
 */
export const ParamedicCharacter: React.FC<ParamedicCharacterProps> = ({
  isTalking,
  isWaving,
}) => {
  return (
    <div
      className={`paramedic-root ${isTalking ? 'pm-talking' : ''} ${isWaving ? 'pm-waving' : ''}`}
      aria-label="Korean 119 Paramedic (구급대원)"
    >
      <div className="pm-ground-shadow" />
      <svg
        viewBox="0 0 180 310"
        className="pm-svg"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="pmShirtGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A7E3CE" />
            <stop offset="100%" stopColor="#6EC7AA" />
          </linearGradient>
          <linearGradient id="pmPantsGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B5172" />
            <stop offset="100%" stopColor="#283A57" />
          </linearGradient>
          <linearGradient id="pmSkinGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE5CE" />
            <stop offset="100%" stopColor="#F6CCA8" />
          </linearGradient>
        </defs>

        {/* Navy 119 Paramedic Pants */}
        <rect x="59" y="198" width="26" height="82" rx="10" fill="url(#pmPantsGrad)" stroke="#3E2A20" strokeWidth="2.8" />
        <rect x="93" y="198" width="26" height="82" rx="10" fill="url(#pmPantsGrad)" stroke="#3E2A20" strokeWidth="2.8" />
        {/* Reflective ankle stripes */}
        <rect x="61" y="252" width="22" height="7" fill="#F1F5F9" opacity="0.9" />
        <rect x="95" y="252" width="22" height="7" fill="#F1F5F9" opacity="0.9" />
        {/* Comfortable Rescue Boots */}
        <path d="M52 276 H86 C90 276 90 296 82 298 H53 C48 298 48 276 52 276 Z" fill="#4A3B34" stroke="#2D201A" strokeWidth="2.8" />
        <path d="M92 276 H127 C132 276 132 296 124 298 H94 C90 298 90 276 92 276 Z" fill="#4A3B34" stroke="#2D201A" strokeWidth="2.8" />

        {/* Left Arm Holding White & Red 119 First Aid Bag */}
        <path d="M55 124 Q34 156 39 188" stroke="#7CCFB4" strokeWidth="20" strokeLinecap="round" />
        <path d="M55 124 Q34 156 39 188" stroke="#3E2A20" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.65" />
        <circle cx="40" cy="192" r="10" fill="url(#pmSkinGrad)" stroke="#4F3526" strokeWidth="2.4" />
        {/* Cute First-Aid Medical Bag */}
        <g transform="translate(13, 194)">
          <path d="M18 0 V-7 H36 V0" stroke="#4F3526" strokeWidth="3.2" fill="none" strokeLinejoin="round" />
          <rect x="0" y="0" width="54" height="38" rx="8" fill="#FFFDF8" stroke="#5A3E30" strokeWidth="2.8" />
          <rect x="0" y="0" width="54" height="10" rx="4" fill="#DC4A42" />
          <rect x="23" y="15" width="8" height="18" rx="1.5" fill="#DC4A42" />
          <rect x="18" y="20" width="18" height="8" rx="1.5" fill="#DC4A42" />
        </g>

        {/* Right Arm Waving Hello! */}
        <g className="pm-arm-wave" style={{ transformOrigin: '122px 124px' }}>
          <path d="M122 124 Q152 104 157 70" stroke="#7CCFB4" strokeWidth="20" strokeLinecap="round" />
          <path d="M122 124 Q152 104 157 70" stroke="#3E2A20" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.65" />
          {/* Friendly Waving Hand */}
          <circle cx="158" cy="64" r="11" fill="url(#pmSkinGrad)" stroke="#4F3526" strokeWidth="2.4" />
          <path d="M150 56 L147 46 M155 53 L155 43 M161 54 L163 44 M166 57 L170 49" stroke="#F8D2B2" strokeWidth="4.2" strokeLinecap="round" />
        </g>

        {/* Crisp Mint-Green & White Korean 119 Paramedic Uniform Jacket */}
        <path
          d="M52 114 C52 102 126 102 126 114 L129 204 C129 209 49 209 49 204 Z"
          fill="url(#pmShirtGrad)"
          stroke="#3E2A20"
          strokeWidth="2.8"
        />
        {/* White V-Collar & Center Zip */}
        <path d="M72 105 L89 128 L106 105" fill="#FFFFFF" stroke="#4F3526" strokeWidth="2.2" />
        <line x1="89" y1="126" x2="89" y2="205" stroke="#438F77" strokeWidth="2.2" />
        {/* Reflective Paramedic Safety Band */}
        <rect x="51" y="170" width="76" height="11" fill="#FFFFFF" opacity="0.88" />
        <rect x="51" y="174" width="76" height="3.5" fill="#94A3B8" opacity="0.55" />
        {/* 119 EMS Cross Patch */}
        <circle cx="109" cy="142" r="11" fill="#FFFFFF" stroke="#DC4A42" strokeWidth="2" />
        <rect x="106.5" y="135" width="5" height="14" rx="1" fill="#DC4A42" />
        <rect x="102" y="139.5" width="14" height="5" rx="1" fill="#DC4A42" />

        {/* Friendly Stethoscope Around Neck */}
        <path d="M70 109 Q89 156 108 109" stroke="#334155" strokeWidth="3.2" fill="none" />
        <circle cx="89" cy="146" r="6.5" fill="#E2E8F0" stroke="#334155" strokeWidth="2.2" />
        <circle cx="89" cy="146" r="2.8" fill="#10B981" />

        {/* Warm Smiling Head & Soft Watercolor Hair (Ponytail) */}
        <rect x="79" y="88" width="20" height="18" rx="6" fill="#F2C39C" />
        {/* Soft Brown Ponytail behind */}
        <path d="M52 56 Q34 72 42 102 Q58 96 62 72 Z" fill="#523626" stroke="#352116" strokeWidth="2.4" />
        {/* Ears */}
        <circle cx="57" cy="64" r="7" fill="url(#pmSkinGrad)" stroke="#4F3526" strokeWidth="2.4" />
        <circle cx="121" cy="64" r="7" fill="url(#pmSkinGrad)" stroke="#4F3526" strokeWidth="2.4" />
        {/* Face */}
        <circle cx="89" cy="62" r="32" fill="url(#pmSkinGrad)" stroke="#4F3526" strokeWidth="2.6" />
        {/* Soft Ghibli Bangs */}
        <path
          d="M55 60 C55 28 123 28 123 60 C116 48 108 44 100 48 C94 40 84 40 78 48 C70 43 62 49 55 60 Z"
          fill="#523626"
          stroke="#352116"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Cute 119 Paramedic Cap */}
        <path d="M60 40 C62 18 116 18 118 40 Z" fill="#FFFDF8" stroke="#3E6B5D" strokeWidth="2.4" />
        <rect x="85" y="23" width="8" height="12" rx="1" fill="#DC4A42" />
        <rect x="83" y="27" width="12" height="4" rx="1" fill="#DC4A42" />
        <path d="M56 40 Q89 33 122 40 Q117 45 89 44 Q61 45 56 40 Z" fill="#3E6B5D" />

        {/* Rosy Cheeks & Kind Glossy Eyes */}
        <ellipse cx="69" cy="72" rx="6" ry="3.5" fill="#F8A3AA" opacity="0.65" />
        <ellipse cx="109" cy="72" rx="6" ry="3.5" fill="#F8A3AA" opacity="0.65" />
        <ellipse cx="77" cy="63" rx="4.4" ry="5.4" fill="#2E1C13" />
        <circle cx="75.5" cy="61" r="1.8" fill="#FFFFFF" />
        <ellipse cx="101" cy="63" rx="4.4" ry="5.4" fill="#2E1C13" />
        <circle cx="99.5" cy="61" r="1.8" fill="#FFFFFF" />

        {/* Friendly Smile */}
        {isTalking ? (
          <ellipse cx="89" cy="78" rx="6.5" ry="5" fill="#C9413A" stroke="#4F3526" strokeWidth="2" className="pm-mouth-talk" />
        ) : (
          <path d="M80 76 Q89 84 98 76" stroke="#4F3526" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        )}
      </svg>
    </div>
  );
};
