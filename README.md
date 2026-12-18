# 🚒 119 Fire Station English Adventure (어린이 소방서 영어 탐험)

동화·수채화 애니메이션풍 그래픽으로 우리나라 5개 소방서를 방문하며, **영어로 말해서 캐릭터를 움직이고 소방차·구급차·소방관을 체험하는 어린이 영어 회화 웹 앱**입니다.

## ✨ 주요 기능

- **우리나라 5개 소방서 & 서로 다른 셔터 구조**
  - **시흥시청소방서**: 셔터 4개 + 우측 119 현관
  - **목감소방서**: 셔터 3개 + 좌측 119 현관 + 벽돌 망루
  - **송도소방서**: 셔터 5개 + 우측 119 현관 + 송도 스카이라인
  - **대구달서소방서**: 셔터 4개 분할형(좌 2 + 중앙 119 현관 + 우 2) + 앞산·83타워
  - **인천강서소방서**: 셔터 6개 본부형 + 좌측 119 현관 (소방차 3종 + 구급차 3종 전체 배치)
- **3초 자동 롤링 셔터 애니메이션**: 처음엔 반투명 셔터가 닫혀 있고, 캐릭터가 가까이 가면 3초 동안 셔터 모터 효과음과 함께 천천히 열리며 내부 소방차·구급차가 등장합니다.
- **소방차 3종 · 구급차 3종**: 펌프차 / 고가사다리차 / 물탱크차 + 일반 119 구급차 / 특수 음압 구급차 / 신속 출동 구급차
- **소방서 내부 소방관 만남**: `"Go inside the fire station!"`으로 내부에 들어가 소방관과 영어 인사, 하이파이브, 119 헬멧 착용 체험
- **쌍둥이 캐릭터 선택 (`장현빈` · `장태빈`)**: 배경 수채화 스타일과 어우러지는 동일한 동화풍 캐릭터에 옷 색상(하늘색 / 민트초록)만 다르게 선택 가능
- **영어 음성 제어 & 어린이 눈높이 영어 음성(TTS)**: Web Speech API 기반 영어 발화 인식 + 상황별 3가지 예시 문장(`Listen & Repeat`) 상시 제공

## 📁 프로젝트 구조

```text
fire-station-english/
├── public/assets/              # 캐릭터 스프라이트 및 차량 내부 일러스트
│   ├── boy-hyunbin.png         # 장현빈 (하늘색 스웨터)
│   ├── boy-taebin.png          # 장태빈 (민트초록 스웨터)
│   ├── inside-firetruck.jpg    # 소방차 운전석 내부
│   ├── inside-ambulance.jpg    # 119 구급차 내부
│   └── station-siheung.jpg     # 시작 화면 커버 배너
├── src/
│   ├── components/
│   │   ├── BoyCharacter.tsx         # 어린이 캐릭터 스프라이트 & 애니메이션
│   │   ├── FireStationInterior.tsx  # 소방서 내부 & 친절한 119 소방관
│   │   ├── ParkedVehicleSvg.tsx     # 차고 내부 소방차 3종 & 구급차 3종 SVG
│   │   ├── PassportModal.tsx        # 119 탐험 스탬프북 & 영어 표현 가이드
│   │   ├── SceneStage.tsx           # 메인 스테이지 & 짧은 말풍선/효과음 VFX
│   │   ├── ShutterStationStage.tsx  # 5개 소방서 셔터 건물 외관 & 3초 셔터 애니메이션
│   │   ├── StationMapBar.tsx        # 상단 5개 소방서 지도 & 캐릭터 전환 바
│   │   ├── VoiceControlDock.tsx     # 영어 마이크 버튼, 3+3 차량 바, 3가지 예시 카드
│   │   └── WelcomeOverlay.tsx       # 시작 화면 & 장현빈/장태빈 선택기
│   ├── data/
│   │   └── stations.ts              # 5개 소방서·셔터·차량·예시 문장 데이터
│   ├── types/
│   │   └── game.ts                  # TypeScript 타입 정의
│   ├── utils/
│   │   ├── audioEngine.ts           # 영어 TTS, STT 음성인식 & Web Audio 효과음
│   │   └── commandParser.ts         # 어린이 발음 친화 영어 명령어 파서
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 🚀 로컬 실행 방법

```bash
npm install
npm run dev
```

브라우저(Chrome / Edge 권장)에서 `http://localhost:5173` 접속 후 마이크 권한을 허용하면 바로 영어 음성으로 플레이할 수 있습니다.
