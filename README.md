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