import React from 'react';
import { Volume2, X } from 'lucide-react';
import { EXPLORER_BADGES } from '../data/stations';
import { CharacterProfile, SpeechLogEntry } from '../types/game';

interface PassportModalProps {
  mode: 'passport' | 'phrasebook';
  character: CharacterProfile;
  earnedBadges: string[];
  speechLog: SpeechLogEntry[];
  showKoreanHint: boolean;
  onClose: () => void;
  onSpeakPhrase: (phrase: string) => void;
}

const BONUS_PHRASES = [
  { en: 'Go to the fire truck!', ko: '소방차 셔터 앞으로 가서 열기!', icon: '🚒' },
  { en: 'Go to the ambulance!', ko: '구급차 셔터 앞으로 가서 열기!', icon: '🚑' },
  { en: 'Go to door 1! / Door 2! / Door 3!', ko: '원하는 번호의 셔터 문으로 가기!', icon: '🚪' },
  { en: 'Open the shutter! / Close the shutter!', ko: '셔터 열기 / 닫기!', icon: '⬆️' },
  { en: 'Go inside the fire station!', ko: '소방서 안으로 들어가 소방관 만나기!', icon: '🧑‍🚒' },
  { en: 'Hello, firefighter! / High five!', ko: '소방관님 안녕! / 하이파이브!', icon: '🙌' },
  { en: 'Touch the fire truck!', ko: '소방차를 만져보자!', icon: '✋' },
  { en: 'Get in the fire truck!', ko: '소방차 안에 타보자!', icon: '🚪' },
  { en: 'Turn on the siren!', ko: '사이렌을 켜자!', icon: '🚨' },
  { en: 'Honk the horn!', ko: '경적을 울려보자!', icon: '📯' },
  { en: 'Go inside the ambulance!', ko: '구급차 안에 들어가자!', icon: '🚑' },
  { en: 'Listen to my heart!', ko: '심장 소리를 들어보자!', icon: '🩺' },
  { en: 'Spray water!', ko: '호스로 물을 뿌리자!', icon: '💦' },
  { en: 'Climb the ladder!', ko: '고가사다리차에 올라가자!', icon: '⬆️' },
  { en: 'Put on the helmet!', ko: '소방관 헬멧을 쓰자!', icon: '⛑️' },
  { en: 'Go to Siheung / Mokgam / Songdo / Daegu / Incheon!', ko: '5개 소방서로 이동하기!', icon: '🗺️' },
];

export const PassportModal: React.FC<PassportModalProps> = ({
  mode,
  character,
  earnedBadges,
  speechLog,
  showKoreanHint,
  onClose,
  onSpeakPhrase,
}) => {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="storybook-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-header">
          <div>
            <h3>
              {mode === 'passport'
                ? `🏅 ${character.nameEn}'s 119 Stamps (${character.nameKo} 스탬프북)`
                : '🗣️ Fun English Commands (영어 명령어)'}
            </h3>
            {showKoreanHint && (
              <p className="modal-sub">
                {mode === 'passport'
                  ? 'Collect all 119 explorer stamps! (영어로 말해서 스탬프를 모아보세요!)'
                  : `English phrases ${character.nameEn} understands! (캐릭터가 알아듣는 영어 표현)`}
              </p>
            )}
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {mode === 'passport' ? (
          <div className="modal-body">
            <div className="badges-grid">
              {EXPLORER_BADGES.map((badge) => {
                const earned = earnedBadges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`badge-card ${earned ? 'earned' : 'locked'}`}
                  >
                    <div className="badge-circle">{badge.emoji}</div>
                    <strong>{badge.titleEn}</strong>
                    {showKoreanHint && <small>({badge.titleKo})</small>}
                    <p>{badge.descriptionEn}</p>
                  </div>
                );
              })}
            </div>

            {speechLog.length > 0 && (
              <div className="speech-history-box">
                <h4>Recent English Log (영어 대화 기록)</h4>
                <ul>
                  {speechLog.slice(0, 6).map((entry) => (
                    <li key={entry.id} className={`log-${entry.speaker}`}>
                      <span className="log-who">
                        {entry.speaker === 'kid'
                          ? '🎤 You (나)'
                          : entry.speaker === 'firefighter'
                            ? '🚒 Firefighter (소방관)'
                            : entry.speaker === 'paramedic'
                              ? '🩺 Paramedic (구급대원)'
                              : `👦 ${character.nameEn} (${character.nameKo})`}
                      </span>
                      <span>{entry.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="modal-body">
            <div className="phrase-list">
              {BONUS_PHRASES.map((p) => (
                <div key={p.en} className="phrase-row">
                  <span className="phrase-icon">{p.icon}</span>
                  <div className="phrase-copy">
                    <strong>&ldquo;{p.en}&rdquo;</strong>
                    {showKoreanHint && <small>{p.ko}</small>}
                  </div>
                  <button
                    type="button"
                    className="phrase-play-btn"
                    onClick={() => onSpeakPhrase(p.en)}
                    aria-label={`Hear ${p.en}`}
                  >
                    <Volume2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
