import React from 'react';
import { ChromaMotionActor } from './ChromaMotionActor';

interface ParamedicCharacterProps {
  isTalking: boolean;
  isWaving: boolean;
  onTap?: () => void;
}

/**
 * Photo-accurate Studio Ghibli Watercolor Korean 119 Paramedic (구급대원)
 * powered by our real Gemini Omni 1.2 Flash AI Motion Video Loop!
 */
export const ParamedicCharacter: React.FC<ParamedicCharacterProps> = ({
  isTalking,
  isWaving,
  onTap,
}) => {
  return (
    <button
      type="button"
      onClick={onTap}
      className={`paramedic-root paramedic-motion-btn ${isTalking ? 'pm-talking' : ''} ${isWaving ? 'pm-waving' : ''}`}
      aria-label="119 구급대원에게 인사하기"
    >
      <div className="pm-ground-shadow" />
      <ChromaMotionActor
        videoSrc="/assets/motion/paramedic-wave.mp4"
        fallbackSrc="/preview-assets/pm-body.png"
        chromaColor="green"
        threshold={0.34}
        playbackRate={isTalking || isWaving ? 1.1 : 0.72}
        className="pm-chroma-actor"
        alt="119 구급대원"
      />
    </button>
  );
};
