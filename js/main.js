/**
 * 이벤트 처리 설계 원칙:
 * 1. HTML 인라인 핸들러(onclick 등)를 배제하고 addEventListener로 구조와 동작을 분리해 유지보수성을 높임.
 * 2. 스크롤 이벤트에 { passive: true } 옵션을 적용해 브라우저 렌더링 성능을 최적화함.
 * 3. 동적 생성 요소(언어 필터 버튼, API 에러 재시도 버튼 등)에 이벤트 위임(Event Delegation) 패턴을 적용함.
 */

// ==========================================================================
// 1. 설정 상수
// ==========================================================================
const GITHUB_USERNAME = 'jobongdang6478-commits';
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mgaypbwe'; // 본인 Formspree 엔드포인트로 교체

// ==========================================================================
// 2. 유틸리티: XSS 방지 (HTML 특수문자 이스케이프)
// ==========================================================================
const escapeHTML = (str = '') =>
  String(str).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));

// ==========================================================================
// 3. 테마 전환 & 시스템 다크 모드 감지 (보너스 4)
// ==========================================================================
const themeToggleBtn = document.getElementById('theme-toggle');
const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

const MOON_ICON = `
  <svg class="icon-moon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
  </svg>
`;

const SUN_ICON = `
  <svg class="icon-sun" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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
    const isDark = theme === 'dark';
    themeToggleBtn.innerHTML = isDark ? SUN_ICON : MOON_ICON;
    themeToggleBtn.setAttribute('aria-label', isDark ? '라이트 모드 전환' : '다크 모드 전환');
  }
};

// 초기 테마: 저장된 사용자 설정 우선, 없으면 OS 시스템 설정 따름
const savedTheme = localStorage.getItem('theme');
applyTheme(savedTheme || (systemDarkQuery.matches ? 'dark' : 'light'));

// OS 테마 변경 실시간 감지 (수동 설정이 없을 때만 자동 반영)
systemDarkQuery.addEventListener('change', (e) => {
  if (!localStorage.getItem('theme')) {
    applyTheme(e.matches ? 'dark' : 'light');
  }
});

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    applyTheme(next);
  });
}

// ==========================================================================
// 4. 모바일 햄버거 메뉴 제어
// ==========================================================================
const hamburgerBtn = document.getElementById('hamburger-btn');
const navMenu = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav-link');

const closeMenu = () => {
  if (!hamburgerBtn || !navMenu) return;
  hamburgerBtn.classList.remove('active');
  navMenu.classList.remove('active');
  hamburgerBtn.setAttribute('aria-expanded', 'false');
};

if (hamburgerBtn && navMenu) {
  hamburgerBtn.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('active');
    hamburgerBtn.classList.toggle('active', isOpen);
    hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
  });

  // 메뉴 항목 클릭 시 닫기
  navMenu.addEventListener('click', (e) => {
    if (e.target.closest('.nav-link')) {
      closeMenu();
    }
  });

  // 메뉴 바깥 영역 클릭 시 닫기
  document.addEventListener('click', (e) => {
    if (!navMenu.contains(e.target) && !hamburgerBtn.contains(e.target)) {
      closeMenu();
    }
  });
}

// ==========================================================================
// 5. 스크롤 효과 (헤더 블러, 맨 위로 버튼, 스크롤 스파이)
// ==========================================================================
const header = document.getElementById('header');
const scrollTopBtn = document.getElementById('scroll-top-btn');
const sections = document.querySelectorAll('main section[id]');

const handleScroll = () => {
  const scrollY = window.scrollY;

  if (header) {
    header.classList.toggle('scrolled', scrollY > 20);
  }

  if (scrollTopBtn) {
    scrollTopBtn.classList.toggle('show', scrollY > 400);
  }

  // 현재 보고 있는 섹션에 맞춰 네비게이션 활성화
  let currentSectionId = '';
  sections.forEach((section) => {
    const sectionTop = section.offsetTop - 120;
    if (scrollY >= sectionTop) {
      currentSectionId = section.getAttribute('id');
    }
  });

  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    link.classList.toggle('active', href === `#${currentSectionId}`);
  });
};

window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

if (scrollTopBtn) {
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ==========================================================================
// 6. 스크롤 등장 애니메이션 (IntersectionObserver)
// ==========================================================================
const fadeElements = document.querySelectorAll('.fade-in');

if ('IntersectionObserver' in window) {
  const fadeObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  fadeElements.forEach((el) => fadeObserver.observe(el));
} else {
  fadeElements.forEach((el) => el.classList.add('visible'));
}

// ==========================================================================
// 7. Hero 섹션 타이핑 효과 (보너스 2)
// ==========================================================================
const initTypingEffect = () => {
  const heroTitle = document.querySelector('.hero-title');
  if (!heroTitle) return;

  const fullText = heroTitle.textContent.trim();
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  heroTitle.textContent = '';
  heroTitle.classList.add('typing');

  let index = 0;
  const typeNext = () => {
    if (index < fullText.length) {
      heroTitle.textContent += fullText[index];
      index += 1;
      setTimeout(typeNext, 110);
    } else {
      setTimeout(() => heroTitle.classList.remove('typing'), 1500);
    }
  };

  typeNext();
};

initTypingEffect();

// ==========================================================================
// 8. GitHub API 프로젝트 연동 + 언어별 필터링 (보너스 1 & XSS 방지)
// ==========================================================================
const projectsFilter = document.getElementById('projects-filter');
const projectsStatus = document.getElementById('projects-status');
const projectsGrid = document.getElementById('projects-grid');

let allRepos = [];
let currentFilter = 'All';

// 특정 저장소의 다중 언어 배지 지원
const getProjectLanguages = (repoName, primaryLang) => {
  if (repoName && repoName.toLowerCase().includes('intro-web')) {
    return ['HTML', 'CSS', 'JavaScript'];
  }
  return primaryLang ? [primaryLang] : ['ETC'];
};

// 프로젝트 카드 HTML 생성 (XSS 방지 적용)
const createProjectCardHTML = (repo) => {
  const { name, description, language, html_url: url } = repo;
  const safeName = escapeHTML(name);
  const safeDesc = escapeHTML(description || '설명이 등록되지 않은 저장소입니다.');
  const safeUrl = escapeHTML(url);

  const languages = getProjectLanguages(name, language);
  const isMultiLang = languages.length >= 3;
  const langBadgesHTML = languages
    .map((lang, index) => {
      const badge = `<span class="project-lang">${escapeHTML(lang)}</span>`;
      return isMultiLang && index === 1
        ? `${badge}<span class="project-langs-break" aria-hidden="true"></span>`
        : badge;
    })
    .join('');

  return `
    <article class="project-card">
      <div>
        <h3>${safeName}</h3>
        <p>${safeDesc}</p>
      </div>
      <div class="project-meta">
        <div class="project-langs ${isMultiLang ? 'multi-langs' : ''}">${langBadgesHTML}</div>
        <a href="${safeUrl}" class="project-link" target="_blank" rel="noopener noreferrer">GitHub →</a>
      </div>
    </article>
  `;
};

// 선택된 언어에 따라 프로젝트 필터링 렌더링 (array.filter 활용)
const renderFilteredProjects = (selectedLang) => {
  if (!projectsGrid || !projectsStatus) return;

  const filtered =
    selectedLang === 'All'
      ? allRepos
      : allRepos.filter((repo) =>
          getProjectLanguages(repo.name, repo.language).includes(selectedLang)
        );

  if (filtered.length === 0) {
    projectsGrid.innerHTML = '';
    projectsStatus.textContent = `'${selectedLang}' 언어에 해당하는 프로젝트가 없습니다.`;
    return;
  }

  projectsStatus.textContent = '';
  projectsGrid.innerHTML = filtered.map(createProjectCardHTML).join('');
};

// 언어별 필터 버튼 동적 생성
const renderFilterButtons = (repos) => {
  if (!projectsFilter) return;

  const langSet = new Set(['All']);
  repos.forEach((repo) => {
    getProjectLanguages(repo.name, repo.language).forEach((lang) => langSet.add(lang));
  });

  projectsFilter.innerHTML = [...langSet]
    .map(
      (lang) =>
        `<button type="button" class="filter-btn ${lang === currentFilter ? 'active' : ''}" data-lang="${escapeHTML(lang)}">${escapeHTML(lang)}</button>`
    )
    .join('');
};

// 필터 버튼 클릭 이벤트 위임
if (projectsFilter) {
  projectsFilter.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;

    currentFilter = btn.dataset.lang;
    projectsFilter.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderFilteredProjects(currentFilter);
  });
}

// GitHub API 데이터 요청
const fetchGitHubProjects = async () => {
  if (!projectsGrid || !projectsStatus) return;

  projectsStatus.textContent = '프로젝트를 불러오는 중입니다...';
  projectsGrid.innerHTML = '';
  if (projectsFilter) projectsFilter.innerHTML = '';

  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=10`
    );

    if (!response.ok) {
      throw new Error(`HTTP 오류 (${response.status})`);
    }

    const repos = await response.json();

    if (!Array.isArray(repos) || repos.length === 0) {
      projectsStatus.textContent = '표시할 공개 저장소가 아직 없습니다.';
      return;
    }

    allRepos = repos;
    currentFilter = 'All';
    renderFilterButtons(allRepos);
    renderFilteredProjects('All');
  } catch (error) {
    projectsStatus.innerHTML = `
      <p>프로젝트를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
      <button type="button" class="retry-btn" id="retry-projects-btn">다시 시도</button>
    `;
  }
};

// 에러 상태 재시도 버튼 이벤트 위임
if (projectsStatus) {
  projectsStatus.addEventListener('click', (e) => {
    if (e.target.closest('#retry-projects-btn')) {
      fetchGitHubProjects();
    }
  });
}

fetchGitHubProjects();

// ==========================================================================
// 9. Contact 폼 유효성 검사 & Formspree 실제 전송 (보너스 3)
// ==========================================================================
const contactForm = document.getElementById('contact-form');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const messageInput = document.getElementById('message');
const nameError = document.getElementById('name-error');
const emailError = document.getElementById('email-error');
const messageError = document.getElementById('message-error');
const formSuccess = document.getElementById('form-success');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const setFieldError = (input, errorEl, message) => {
  if (!input || !errorEl) return;
  input.classList.toggle('invalid', Boolean(message));
  errorEl.textContent = message;
};

const validateForm = () => {
  let isValid = true;

  const nameVal = nameInput.value.trim();
  const emailVal = emailInput.value.trim();
  const messageVal = messageInput.value.trim();

  if (nameVal.length < 2) {
    setFieldError(nameInput, nameError, '이름은 2글자 이상 입력해 주세요.');
    isValid = false;
  } else {
    setFieldError(nameInput, nameError, '');
  }

  if (!EMAIL_REGEX.test(emailVal)) {
    setFieldError(emailInput, emailError, '올바른 이메일 형식을 입력해 주세요.');
    isValid = false;
  } else {
    setFieldError(emailInput, emailError, '');
  }

  if (messageVal.length < 10) {
    setFieldError(messageInput, messageError, '메시지는 10글자 이상 입력해 주세요.');
    isValid = false;
  } else {
    setFieldError(messageInput, messageError, '');
  }

  return isValid;
};

if (contactForm) {
  // 입력 시 에러 메시지 즉시 초기화
  [
    [nameInput, nameError],
    [emailInput, emailError],
    [messageInput, messageError],
  ].forEach(([input, errorEl]) => {
    if (input) {
      input.addEventListener('input', () => setFieldError(input, errorEl, ''));
    }
  });

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (formSuccess) formSuccess.textContent = '';

    if (!validateForm()) return;

    const submitBtn = contactForm.querySelector('.btn-submit');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = '전송 중...';
    }

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: nameInput.value.trim(),
          email: emailInput.value.trim(),
          message: messageInput.value.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error('전송 실패');
      }

      if (formSuccess) {
        formSuccess.textContent = '메시지가 성공적으로 전송되었습니다!';
      }
      contactForm.reset();
    } catch (error) {
      if (formSuccess) {
        formSuccess.textContent = '전송 중 오류가 발생했습니다. Formspree 설정 또는 네트워크를 확인해 주세요.';
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = '메시지 보내기';
      }
    }
  });
}