# 나를 소개하는 웹사이트 처음부터 만들기

외부 프레임워크나 라이브러리 없이 순수 **HTML5, CSS3, JavaScript(ES6+)**만으로 제작한 반응형 개인 포트폴리오 웹사이트입니다.  
"사용자 이벤트 → 상태 변경 → DOM 업데이트"로 이어지는 웹의 기본 동작 원리와 GitHub API 비동기 통신 및 상태별 UI 처리를 직접 구현했습니다.

## 배포 URL
- **Live Demo:** https://jobongdang6478-commits.github.io/intro-web-d12m1/

---

## 스크린샷

### 데스크톱 화면 (라이트 모드)
| Hero 섹션 | About & Skills 섹션 |
| :---: | :---: |
| ![Hero 섹션](./images/screenshot-desktop1.png) | ![About 및 Skills 섹션](./images/screenshot-desktop2.png) |

| Projects 섹션 (GitHub API 연동) | Contact 섹션 (폼 유효성 검사) |
| :---: | :---: |
| ![Projects 섹션](./images/screenshot-desktop3.png) | ![Contact 섹션](./images/screenshot-desktop4.png) |

### 다크 모드 & 모바일 반응형
| 다크 모드 | 모바일 화면 |
| :---: | :---: |
| ![다크 모드](./images/screenshot-desktop-dark..jpeg) | ![모바일 화면](./images/screenshot-mobile..png) |

---

## 사용 기술
- **Markup:** HTML5 (Semantic Tags: `header`, `nav`, `main`, `section`, `article`, `footer`)
- **Styling:** CSS3 (CSS Variables, Flexbox, Grid, Mobile-First Responsive Design)
- **Script:** Vanilla JavaScript (ES6+, DOM API, Intersection Observer, Fetch API, `localStorage`)
- **Deploy:** GitHub Pages

---

## 주요 기능 및 구현 기준
1. **반응형 레이아웃 (모바일 퍼스트)**
   - 브레이크포인트: `768px` (태블릿), `1024px` (데스크톱)
   - 네비게이션: Flexbox / Projects 카드: CSS Grid (`auto-fit`, `minmax`, `align-items: start`)
2. **인터랙션 및 상태 관리**
   - **다크 모드 토글:** `[data-theme="dark"]` CSS 변수 전환 및 `localStorage` 상태 유지
   - **햄버거 메뉴:** 모바일 환경 메뉴 토글(`classList.toggle('active')`), 바깥 영역 클릭 및 `ESC` 키 닫기
   - **네비게이션 스타일 변경:** 스크롤 **`60px`** 이상에서 반투명 블러 배경(`.scrolled`) 적용
   - **스크롤 탑 버튼:** 스크롤 **`300px`** 이상에서 버튼 노출(`.show`), 클릭 시 최상단 부드러운 이동
   - **스크롤 등장 애니메이션:** `IntersectionObserver` 임계값(**`threshold: 0.2`**) 적용
   - **Scroll Spy:** 현재 보고 있는 섹션에 맞춰 네비게이션 활성 상태 표시
3. **Contact 폼 유효성 검사**
   - `input` 실시간 검증 및 `submit` 시 `event.preventDefault()` 처리
   - 필수값 및 이메일 형식 검증, 필드별 에러 메시지 및 제출 성공 메시지 표시
4. **GitHub API 연동 (`Projects` 섹션)**
   - `fetch` + `async/await` + `try/catch`로 본인 저장소 목록 동적 렌더링
   - **로딩 / 성공 / 에러(재시도 버튼 포함) / 빈 상태** 4가지 UI 구현
   - 별점 제거 및 `intro-web` 저장소 다중 언어(`HTML`, `CSS`, `JavaScript`) 배지 레이아웃 커스터마이징

---
## 기술 설계 의도

### 1. 시맨틱 태그(Semantic Markup) 선택 기준
단순한 `<div>` 남용을 피하고, 스크린 리더 접근성과 문서 구조 파악을 위해 각 영역의 역할에 맞는 시맨틱 태그를 배치했습니다.
- **`<header>`**: 페이지 최상단 고정 영역으로 로고, 메인 네비게이션, 테마 토글 등 전역 제어 요소를 감쌉니다.
- **`<nav>`**: 섹션 간 이동을 담당하는 주요 네비게이션 링크 목록을 명시해 키보드·보조기기 탐색을 돕습니다.
- **`<main>`**: 헤더와 푸터를 제외한 페이지의 핵심 콘텐츠 영역을 단일 요소로 구분합니다.
- **`<section>`**: Hero, About, Skills, Projects, Contact처럼 독립된 주제와 제목(`<h2>`)을 가진 콘텐츠 구획을 나눕니다.
- **`<article>`**: GitHub API로 렌더링되는 각 프로젝트 카드처럼 그 자체로 독립적인 의미를 가지는 콘텐츠 단위에 사용했습니다.
- **`<footer>`**: 저작권 정보와 외부 GitHub 링크 등 페이지 하단 부가 정보를 담습니다.

### 2. `addEventListener` 사용 이유 및 이벤트 관리 전략
- **인라인 이벤트 회피 및 관심사 분리:** HTML에 `onclick` 같은 인라인 핸들러를 직접 작성하지 않고 `js/main.js`에서 `addEventListener`로 이벤트를 연결해 마크업(구조)과 스크립트(동작)를 분리했습니다.
- **유지보수성 및 확장성:** 하나의 DOM 요소에 여러 리스너를 충돌 없이 등록할 수 있으며, `scroll` 이벤트에 `{ passive: true }` 옵션을 적용해 스크롤 성능을 확보했습니다.
- **이벤트 위임(Event Delegation) 고려:** 햄버거 메뉴 바깥 클릭 감지(`document` 레벨 리스너)처럼 상위 요소에서 이벤트를 제어하거나, 향후 동적 생성 요소(API로 추가되는 프로젝트 카드·버튼 등)가 늘어날 때 부모 요소에 리스너를 위임해 메모리 사용을 줄일 수 있도록 구조화했습니다.

---

### 3. 모바일 퍼스트(Mobile-First) 반응형 설계 이유
데스크톱 우선(`max-width`) 대신 모바일 화면을 기본 스타일로 두고 화면이 넓어질 때(`min-width: 768px`, `1024px`) 레이아웃을 확장하는 모바일 퍼스트 방식을 선택했습니다.
- **점진적 향상(Progressive Enhancement)과 코드 간결성:** 가장 단순한 1열 모바일 구조를 기본값으로 작성하고, 태블릿·데스크톱 구간에서 다단 그리드와 여백만 덧붙여 불필요한 CSS 덮어쓰기(Override)와 스타일 충돌을 줄였습니다.
- **모바일 환경 렌더링 효율:** 상대적으로 자원이 제한적인 모바일 기기에서는 기본 CSS만 해석하고 데스크톱용 미디어 쿼리는 무시하므로, 초기 렌더링 부담을 낮출 수 있습니다.
- **핵심 콘텐츠 중심의 정보 위계:** 좁은 화면에서 꼭 필요한 정보와 탐색 흐름(햄버거 메뉴 → 핵심 섹션)을 우선 설계해, 데스크톱으로 확장했을 때도 불필요한 장식 없이 일관된 가독성을 유지했습니다.
---
---

## 보너스 과제 및 보안 개선

- **XSS 방지 (보안):** GitHub API 데이터를 `innerHTML`로 렌더링하기 전 `escapeHTML()`로 특수문자(`<`, `>`, `&`, `"`, `'`)를 변환해 스크립트 실행 취약점을 차단했습니다.
- **프로젝트 언어 필터링:** `array.filter()`와 이벤트 위임을 활용해 언어별 필터 버튼으로 저장소를 동적 분류합니다.
- **Hero 타이핑 효과:** 메인 타이틀에 타자기 애니메이션을 적용하고, `prefers-reduced-motion` 설정 시 즉시 전체 텍스트가 표시되도록 대응했습니다.
- **시스템 다크 모드 감지:** `prefers-color-scheme` 미디어 쿼리로 OS 테마를 자동 감지하며, 사용자가 직접 테마를 전환한 경우 `localStorage` 설정을 우선 적용합니다.
- **Contact 폼 실제 전송:** Formspree API를 연동해 유효성 검사 통과 시 실제 이메일이 발송되도록 구현했습니다.

### Contact 폼 전송 확인
![Contact 폼 전송 확인](./images/screenshot-contact.png)

---

## 프로젝트 구조
```text
.
├── index.html                    # 시맨틱 마크업 기반 메인 페이지
├── css/
│   └── style.css                 # CSS 변수, 다크 모드, 반응형 스타일
├── js/
│   └── main.js                   # 인터랙션, 다크 모드, 폼 검증, GitHub API 연동
├── images/
│   ├── profile.jpg               # About 섹션 프로필 이미지
│   ├── screenshot-desktop1.png   # 데스크톱 Hero 화면
│   ├── screenshot-desktop2.png   # 데스크톱 About & Skills 화면
│   ├── screenshot-desktop3.png   # 데스크톱 Projects 화면
│   ├── screenshot-desktop4.png   # 데스크톱 Contact 화면
│   ├── screenshot-desktop-dark.png # 데스크톱 다크 모드 화면
│   └── screenshot-mobile.png     # 모바일 반응형 화면
└── README.md                     # 프로젝트 문서