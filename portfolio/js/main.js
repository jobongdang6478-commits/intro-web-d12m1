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