import React from 'react';
import { BoyPose, CharacterProfile } from '../types/game';
import { ChromaMotionActor } from './ChromaMotionActor';

interface BoyCharacterProps {
  character: CharacterProfile;
  pose: BoyPose;
  facing: 'left' | 'right';
  wearingHelmet: boolean;
  isTalking: boolean;
  scale?: number;
}

/**
 * Real Studio Ghibli Watercolor AI Motion Video Loop Twin Character (Hyunbin / Taebin)
 * Normalizes walk-vs-wave visual height so the boy NEVER grows or shrinks while walking!
 */
export const BoyCharacter: React.FC<BoyCharacterProps> = ({
  character,
  pose,
  facing,
  isTalking,
  scale = 1,
}) => {
  const isWalking = pose === 'walking';
  const isSpraying = pose === 'spraying';
  const isListening = pose === 'listening';
  const isActiveWave =
    pose === 'waving' || pose === 'talking' || pose === 'jumping' || isTalking;

  const isTaebin = character.id === 'taebin';
  const videoSrc = isWalking
    ? `/assets/motion/${character.id}-walk.mp4`
    : `/assets/motion/${character.id}-wave.mp4`;

  // In walk video the boy faces right (+1); flip when walking left!
  const flipX = facing === 'left' ? -1 : 1;

  // Normalize R2V walk clip height (which fills ~82% of frame) down to wave clip height (~66% of frame)
  // so the boy's size stays 100% consistent when switching between idle/wave and walking!
  const normalizedScale = isWalking ? 0.78 : 1.0;

  return (
    <div
      className={`boy-root boy-pose-${pose} ${isTalking ? 'boy-is-talking' : ''}`}
      style={{
        transform: `scale(${scale})`,
      }}
      aria-label={`${character.nameEn} (${character.nameKo})`}
    >
      <div className="boy-ground-shadow" />

      <div
        className="boy-flip-wrapper"
        style={{
          transform: `scaleX(${flipX})`,
        }}
      >
        <div className="boy-motion-stage">
          <ChromaMotionActor
            videoSrc={videoSrc}
            fallbackSrc={character.spriteSrc}
            chromaColor={isTaebin ? 'magenta' : 'green'}
            threshold={isTaebin ? 0.34 : 0.33}
            playbackRate={isWalking ? 0.85 : isActiveWave ? 1.0 : 0.52}
            contentScale={normalizedScale}
            className="boy-chroma-actor"
            alt={`${character.nameEn} (${character.nameKo})`}
          />

          {/* Cute Walking Dust Puff & Waving Sparkle */}
          {isWalking && <div className="boy-dust-puff" aria-hidden="true" />}
          {pose === 'waving' && (
            <div className="boy-wave-sparkle" aria-hidden="true">
              ✨
            </div>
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

      <div
        className="boy-name-chip"
        style={{ borderColor: character.shirtColor }}
      >
        {character.nameEn} ({character.nameKo})
      </div>
    </div>
  );
};
