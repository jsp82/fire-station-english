import React from 'react';
import { BoyPose, CharacterProfile } from '../types/game';

interface BoyCharacterProps {
  character: CharacterProfile;
  pose: BoyPose;
  facing: 'left' | 'right';
  wearingHelmet: boolean;
  isTalking: boolean;
  scale?: number;
}

/**
 * Articulated 5-layer Studio Ghibli gouache watercolor boy rig (장현빈 / 장태빈)
 * Features genuine alternating leg strides while walking, real shoulder-pivoted
 * hand waving, optional 119 helmet, water hose nozzle, and stethoscope!
 */
export const BoyCharacter: React.FC<BoyCharacterProps> = ({
  character,
  pose,
  facing,
  wearingHelmet,
  isTalking,
  scale = 1,
}) => {
  const isRiding = pose === 'riding';
  const isSpraying = pose === 'spraying';
  const isListening = pose === 'listening';
  const p = character.rigPrefix;

  const flipX = facing === 'left' ? -1 : 1;

  return (
    <div
      className={`boy-root boy-pose-${pose} ${isTalking ? 'boy-is-talking' : ''}`}
      style={{
        transform: `scale(${scale})`,
      }}
      aria-label={`${character.nameKo} (${character.nameEn})`}
    >
      {!isRiding && <div className="boy-ground-shadow" />}

      <div
        className="boy-flip-wrapper"
        style={{
          transform: `scaleX(${flipX})`,
        }}
      >
        <div className={`boy-rig-stage ${isRiding ? 'riding-crop' : ''}`}>
          {/* Articulated 5-Layer Ghibli Watercolor Rig */}
          <img
            src={`/assets/rig/${p}-leg-left.png`}
            alt=""
            className="rig-layer rig-leg-left"
            draggable={false}
          />
          <img
            src={`/assets/rig/${p}-leg-right.png`}
            alt=""
            className="rig-layer rig-leg-right"
            draggable={false}
          />
          <img
            src={`/assets/rig/${p}-arm-left.png`}
            alt=""
            className="rig-layer rig-arm-left"
            draggable={false}
          />
          <img
            src={`/assets/rig/${p}-arm-wave.png`}
            alt=""
            className="rig-layer rig-arm-wave"
            draggable={false}
          />
          <img
            src={`/assets/rig/${p}-body.png`}
            alt={character.nameKo}
            className="rig-layer rig-body"
            draggable={false}
          />

          {/* Cute Walking Dust Puff & Waving Sparkle */}
          {!isRiding && <div className="boy-dust-puff" aria-hidden="true" />}
          {pose === 'waving' && (
            <div className="boy-wave-sparkle" aria-hidden="true">
              ✨
            </div>
          )}

          {/* Painterly 119 Red Helmet Overlay */}
          {wearingHelmet && (
            <svg
              viewBox="0 0 120 70"
              className="boy-helmet-overlay"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M16 46 C18 10 100 10 102 46 Z"
                fill="#D93D38"
                stroke="#6E281C"
                strokeWidth="3.5"
              />
              <path
                d="M6 47 Q59 38 114 47 Q110 56 59 53 Q10 56 6 47 Z"
                fill="#BC2D28"
                stroke="#6E281C"
                strokeWidth="3"
              />
              <path
                d="M49 20 H69 L66 40 L59 44 L52 40 Z"
                fill="#F7D459"
                stroke="#855814"
                strokeWidth="2.4"
              />
              <text
                x="59"
                y="35"
                textAnchor="middle"
                fill="#8C1D18"
                fontSize="11"
                fontWeight="800"
                fontFamily="Fredoka, sans-serif"
              >
                119
              </text>
              <path
                d="M29 29 Q38 19 48 21"
                stroke="#F5A7A3"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.8"
              />
            </svg>
          )}

          {/* Fire Hose Nozzle Prop when Spraying Water */}
          {isSpraying && (
            <svg
              viewBox="0 0 80 50"
              className="boy-hose-overlay"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M8 38 Q32 30 56 22"
                stroke="#EAB308"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <rect
                x="52"
                y="12"
                width="20"
                height="13"
                rx="3"
                transform="rotate(-14 52 12)"
                fill="#D93D38"
                stroke="#6E281C"
                strokeWidth="2.5"
              />
            </svg>
          )}

          {/* Stethoscope Badge when Listening to Heart */}
          {isListening && (
            <div className="boy-stethoscope-tag" aria-hidden="true">
              🩺
            </div>
          )}
        </div>
      </div>

      {!isRiding && (
        <div
          className="boy-name-chip"
          style={{ borderColor: character.shirtColor }}
        >
          {character.nameKo}
        </div>
      )}
    </div>
  );
};
