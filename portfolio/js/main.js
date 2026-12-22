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

  // 메뉴 항목 클릭 시 닫기
  navLinks.forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  // 메뉴 바깥 영역 클릭 시 닫기
  document.addEventListener('click', (event) => {
    if (!navMenu.classList.contains('active')) return;
    const isClickInsideNav = navMenu.contains(event.target) || hamburgerBtn.contains(event.target);
    if (!isClickInsideNav) {
      closeMobileMenu();
    }
  });

  // Escape 키로 닫기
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