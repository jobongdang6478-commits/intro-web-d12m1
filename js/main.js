/**
 * 이벤트 처리 설계 원칙:
 * 1. HTML 인라인 핸들러(onclick 등)를 배제하고 addEventListener로 구조와 동작을 분리해 유지보수성을 높임.
 * 2. 스크롤 이벤트에 { passive: true } 옵션을 적용해 브라우저 렌더링 성능을 최적화함.
 * 3. 다수 요소나 동적 생성 요소(GitHub API 상태 UI 등) 확장 시 이벤트 위임(Event Delegation) 패턴을 고려함.
 */


// =========================================
// DOM 요소 선택
// =========================================
const header = document.querySelector('#header');
const navMenu = document.querySelector('#nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const hamburgerBtn = document.querySelector('#hamburger-btn');
const scrollTopBtn = document.querySelector('#scroll-top-btn');
const fadeInSections = document.querySelectorAll('.fade-in');
const allSections = document.querySelectorAll('main section[id]');

// 스크롤 임계값 (README에 명시할 기준값)
const HEADER_SCROLL_THRESHOLD = 60;
const SCROLL_TOP_THRESHOLD = 300;
const OBSERVER_THRESHOLD = 0.2;

// =========================================
// 1. 햄버거 메뉴 토글 (X 변형 + 바깥 클릭/ESC 닫기)
// =========================================
const closeMobileMenu = () => {
  if (!navMenu || !hamburgerBtn) return;
  navMenu.classList.remove('active');
  hamburgerBtn.classList.remove('active');
  hamburgerBtn.setAttribute('aria-expanded', 'false');
};

if (hamburgerBtn && navMenu) {
  hamburgerBtn.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('active');
    hamburgerBtn.classList.toggle('active', isOpen);
    hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  document.addEventListener('click', (event) => {
    if (!navMenu.classList.contains('active')) return;
    const isClickInsideNav = navMenu.contains(event.target) || hamburgerBtn.contains(event.target);
    if (!isClickInsideNav) {
      closeMobileMenu();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navMenu.classList.contains('active')) {
      closeMobileMenu();
    }
  });
}

// =========================================
// 2. 스크롤 이벤트 (passive 옵션 적용)
// =========================================
window.addEventListener(
  'scroll',
  () => {
    const scrollY = window.scrollY;

    if (header) {
      header.classList.toggle('scrolled', scrollY >= HEADER_SCROLL_THRESHOLD);
    }

    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle('show', scrollY >= SCROLL_TOP_THRESHOLD);
    }
  },
  { passive: true }
);

if (scrollTopBtn) {
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// =========================================
// 3. Intersection Observer 스크롤 애니메이션
// =========================================
const sectionObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: OBSERVER_THRESHOLD,
  }
);

fadeInSections.forEach((section) => {
  sectionObserver.observe(section);
});

// =========================================
// 4. 현재 섹션 표시 (Scroll Spy)
// =========================================
const scrollSpyObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const currentId = entry.target.getAttribute('id');

      navLinks.forEach((link) => {
        const isCurrent = link.getAttribute('href') === `#${currentId}`;
        link.classList.toggle('active', isCurrent);
      });
    });
  },
  {
    rootMargin: '-40% 0px -50% 0px',
  }
);

allSections.forEach((section) => {
  scrollSpyObserver.observe(section);
});

// =========================================
// 5. 다크 모드 토글 & localStorage 상태 유지
// =========================================
const themeToggleBtn = document.querySelector('#theme-toggle');
const THEME_STORAGE_KEY = 'portfolio-theme';

const MOON_ICON = `
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
  </svg>
`;

const SUN_ICON = `
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="5"></circle>
    <line x1="12" y1="1" x2="12" y2="3"></line>
    <line x1="12" y1="21" x2="12" y2="23"></line>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
    <line x1="1" y1="12" x2="3" y2="12"></line>
    <line x1="21" y1="12" x2="23" y2="12"></line>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
  </svg>
`;

const applyTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme);
  if (themeToggleBtn) {
    themeToggleBtn.innerHTML = theme === 'dark' ? SUN_ICON : MOON_ICON;
    themeToggleBtn.setAttribute(
      'aria-label',
      theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'
    );
  }
};

let currentTheme = localStorage.getItem(THEME_STORAGE_KEY) || 'light';
applyTheme(currentTheme);

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_STORAGE_KEY, currentTheme);
    applyTheme(currentTheme);
  });
}

// =========================================
// 6. Contact 폼 유효성 검사 (input & submit 이벤트)
// =========================================
const contactForm = document.querySelector('#contact-form');
const nameInput = document.querySelector('#name');
const emailInput = document.querySelector('#email');
const messageInput = document.querySelector('#message');

const nameError = document.querySelector('#name-error');
const emailError = document.querySelector('#email-error');
const messageError = document.querySelector('#message-error');
const formSuccess = document.querySelector('#form-success');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateName = () => {
  const value = nameInput.value.trim();
  if (!value) {
    nameError.textContent = '이름을 입력해 주세요.';
    return false;
  }
  nameError.textContent = '';
  return true;
};

const validateEmail = () => {
  const value = emailInput.value.trim();
  if (!value) {
    emailError.textContent = '이메일을 입력해 주세요.';
    return false;
  }
  if (!EMAIL_REGEX.test(value)) {
    emailError.textContent = '올바른 이메일 형식이 아닙니다. (예: name@example.com)';
    return false;
  }
  emailError.textContent = '';
  return true;
};

const validateMessage = () => {
  const value = messageInput.value.trim();
  if (!value) {
    messageError.textContent = '메시지 내용을 입력해 주세요.';
    return false;
  }
  messageError.textContent = '';
  return true;
};

if (contactForm && nameInput && emailInput && messageInput) {
  nameInput.addEventListener('input', validateName);
  emailInput.addEventListener('input', validateEmail);
  messageInput.addEventListener('input', validateMessage);

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    formSuccess.textContent = '';

    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isMessageValid = validateMessage();

    if (isNameValid && isEmailValid && isMessageValid) {
      formSuccess.textContent = '메시지가 성공적으로 전송되었습니다! 감사합니다.';
      contactForm.reset();
    }
  });
}

// =========================================
// 7. GitHub API 연동 & 상태 기반 렌더링 (로딩/성공/에러/빈 상태)
// =========================================
const GITHUB_USERNAME = 'jobongdang6478-commits';
const GITHUB_API_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=12`;

const projectsStatus = document.querySelector('#projects-status');
const projectsGrid = document.querySelector('#projects-grid');

// 프로젝트 섹션 상태 객체 (상태 -> 렌더링 흐름)
const projectsState = {
  status: 'idle', // 'loading' | 'success' | 'empty' | 'error'
  repos: [],
};

// 상태 변경 헬퍼: 상태를 바꾸면 자동으로 화면을 다시 그림
const setProjectsState = (nextState) => {
  Object.assign(projectsState, nextState);
  renderProjects();
};

// 특정 저장소의 사용 기술(언어)을 여러 개 표시하고 싶을 때 지정
const getProjectLanguages = (name, primaryLanguage) => {
  if (name.toLowerCase().includes('intro-web')) {
    return ['HTML', 'CSS', 'JavaScript'];
  }
  return [primaryLanguage || 'Etc'];
};

// 프로젝트 카드 HTML 생성 (구조분해 할당 + 템플릿 리터럴)
const createProjectCardHTML = (repo) => {
  const { name, description, language, html_url: url } = repo;
  const languages = getProjectLanguages(name, language);
  const isMultiLang = languages.length >= 3;
const langBadgesHTML = languages
    .map((lang, index) => {
      const badge = `<span class="project-lang">${lang}</span>`;
      // 도구가 3개 이상일 때 2번째 배지(CSS) 뒤에 줄바꿈 삽입
      return isMultiLang && index === 1
        ? `${badge}<span class="project-langs-break" aria-hidden="true"></span>`
        : badge;
    })
    .join('');
  return `
    <article class="project-card">
      <div>
        <h3>${name}</h3>
        <p>${description || '설명이 등록되지 않은 저장소입니다.'}</p>
      </div>
      <div class="project-meta">
        <div class="project-langs ${isMultiLang ? 'multi-langs' : ''}">${langBadgesHTML}</div>
        <a href="${url}" class="project-link" target="_blank" rel="noopener noreferrer">GitHub →</a>
      </div>
    </article>
  `;
};

// 현재 상태에 따라 Projects 섹션 UI 렌더링
const renderProjects = () => {
  if (!projectsStatus || !projectsGrid) return;

  const { status, repos } = projectsState;

  if (status === 'loading') {
    projectsGrid.innerHTML = '';
    projectsStatus.innerHTML = `
      <div class="status-box">
        <div class="spinner" aria-hidden="true"></div>
        <p>프로젝트를 불러오는 중입니다...</p>
      </div>
    `;
    return;
  }

  if (status === 'error') {
    projectsGrid.innerHTML = '';
    projectsStatus.innerHTML = `
      <div class="status-box">
        <p>프로젝트를 불러올 수 없습니다.</p>
        <button type="button" id="retry-projects-btn" class="btn btn-secondary">다시 시도</button>
      </div>
    `;

    const retryBtn = document.querySelector('#retry-projects-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', fetchGitHubRepos);
    }
    return;
  }

  if (status === 'empty') {
    projectsGrid.innerHTML = '';
    projectsStatus.innerHTML = `
      <div class="status-box">
        <p>표시할 프로젝트가 없습니다.</p>
      </div>
    `;
    return;
  }

  if (status === 'success') {
    projectsStatus.innerHTML = '';
    projectsGrid.innerHTML = repos.map(createProjectCardHTML).join('');
  }
};

// GitHub API 비동기 호출 (fetch + async/await + try/catch)
const fetchGitHubRepos = async () => {
  setProjectsState({ status: 'loading' });

  try {
    const response = await fetch(GITHUB_API_URL);

    if (!response.ok) {
      throw new Error(`GitHub API 요청 실패 (HTTP ${response.status})`);
    }

    const data = await response.json();

    // 포크(fork) 저장소를 제외한 본인 프로젝트만 필터링
    const ownRepos = data.filter(({ fork }) => !fork);

    if (ownRepos.length === 0) {
      setProjectsState({ status: 'empty', repos: [] });
      return;
    }

    setProjectsState({ status: 'success', repos: ownRepos });
  } catch (error) {
    console.error('GitHub 저장소 로드 에러:', error);
    setProjectsState({ status: 'error', repos: [] });
  }
};

// 페이지 로드 시 자동 실행
fetchGitHubRepos();