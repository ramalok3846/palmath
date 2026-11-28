# 🌟 PaLMath — 개인 맞춤 수학 학습 (PAL 서비스)

초등 1학년 ~ 고등 3학년 **전 단원(2015·2022 개정 147개 단원)** 을 개념 → 확인 퀴즈 → 적응형 연습 → 복습으로 이어 주는 정적 웹 서비스예요.
PAL 통합 로그인(Firebase Auth SSO)과 PAL 콘솔(Analytics·이벤트)에 연결돼 있어요.

## 구성
| 영역 | 파일 | 설명 |
|---|---|---|
| 문제 엔진 | `public/js/core.js` `engine.js` `topics-*.js` | 단원마다 **파라미터로 매번 새로 생성**되는 문제(88개 토픽). 정답·보기·해설을 함께 만들고, 같은 시험 코드(seed)면 같은 시험지가 나와요 |
| 그림 | `public/js/figures.js` | 도형·입체·좌표평면 그래프·통계 그래프·시계·수직선 등 SVG 생성기 |
| 수식 | `public/vendor/katex` | KaTeX(로컬 포함, CDN 불필요) |
| 학습 기록 | `public/js/store.js` | 진도·오답·스트릭·XP·시험을 한 문서로 저장 (기기 + 로그인 시 Realtime Database) |
| 로그인 | `public/js/firebase-init.js` `pal-sso.js` | PAL 홈페이지와 같은 Firebase 프로젝트·SSO. 게스트(기기 저장) 모드도 지원 |
| 콘솔 연결 | `public/js/pal-analytics.js` | 앱 ID `palmath` 로 `analytics/ev/…` 에 접속 기록, `PalAnalytics.event()` 로 행동 이벤트 |
| 화면 | `public/{index,home,study,exam,review,streak,curriculum-info,admin}` | 모든 링크가 상대 경로라 `/palmath/` 폴더로 옮겨도 그대로 동작 |

## 콘솔에 남기는 행동 이벤트 (콘솔 > Analytics > 이벤트)
`login-start` `login-done` `guest-start` `study-start` `concept-done` `quiz-done` `practice-done` `exam-start` `exam-print` `exam-submit` `suggestion`
문제 내용·답안·이름·이메일은 기록하지 않아요.

## 실행·테스트
```bash
cd public && python3 -m http.server 8123          # http://localhost:8123 (게스트로 체험)
node tests/engine.test.js                          # 전 단원 문제 생성·KaTeX·SVG·정답 검증 (147개 단원)
NODE_PATH=$(npm root -g) node tests/smoke.js       # Playwright 화면 스모크 테스트
```

## 배포 (정적)
- Vercel: `vercel.json`(outputDirectory=public). 통합 로그인은 `*.ramalok.kr` 주소(예: `math.ramalok.kr`)나 홈페이지의 `/palmath/` 폴더에서 동작해요. 그 밖의 주소는 게스트 모드만 열려요.
- 홈페이지 저장소의 서비스 폴더로 옮길 때는 `public/` 내용을 `palmath/` 로 복사하고 `config/site.json` 에 `/palmath` 를 서비스 폴더로 등록하세요(`npm run sync`).

## Firebase 규칙 (게시 필요)
`database.rules.palmath.json` 의 `palmath` 노드를 홈페이지 저장소 `database.rules.all.json` 에 넣고 Firebase 콘솔에 게시해야 학습 기록·건의함이 저장돼요. (게시 전에는 로그인해도 기기에만 저장돼요.)

## 이전 버전에서 달라진 점
- 아이디/비밀번호(RTDB 평문) 방식 제거 → PAL SSO(Firebase Auth)
- 하드코딩된 소수의 문제 → 모든 단원 절차 생성 + 그림·수식(KaTeX) + 해설
- 서버(Python) 제거, 정적 사이트로 단순화
