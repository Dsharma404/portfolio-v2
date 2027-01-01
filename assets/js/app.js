// Deepak Sharma Portfolio - Core SPA Client Router & Controller
import { PORTFOLIO_DATA } from './content-data.js';
import { initTerminal } from './terminal.js';
import { initLanyardBadge } from './lanyard-badge.js';
import { initTelemetryMotion } from './telemetry-motion.js';
import { initTransitionCarousel } from './transition-carousel.js';

// DOM Element references
const views = ['home', 'about', 'projects', 'experience', 'skills', 'contact'];
const navLinks = document.querySelectorAll('.nav-link');
const mobileDrawer = document.getElementById('mobile-drawer');
const modalOverlay = document.getElementById('project-modal');
const modalContent = document.getElementById('modal-body-content');

// 1. ROUTER & ADAPTIVE NAV CONTROLLER
export function initRouter() {
  const announcementPill = document.getElementById('hero-announcement');
  const siteNav = document.getElementById('site-nav');

  function updateAnnouncementAndNavTone() {
    const rawHash = window.location.hash.replace('#/', '').replace('#', '').trim();
    const activeRoute = views.includes(rawHash) ? rawHash : 'home';

    if (announcementPill) {
      const showPill = activeRoute === 'home' && window.scrollY < 48;
      announcementPill.classList.toggle('is-hidden', !showPill);
    }

    if (siteNav) {
      let tone = 'light';
      const probeY = 44;
      const bands = document.querySelectorAll('[data-nav-tone]');
      for (const band of bands) {
        if (band.closest('section.hidden')) continue;
        const rect = band.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          tone = band.getAttribute('data-nav-tone') || 'light';
          break;
        }
      }
      siteNav.classList.remove('nav-tone-light', 'nav-tone-dark', 'nav-tone-blue');
      siteNav.classList.add(`nav-tone-${tone}`);
    }
  }

  function handleRoute() {
    const rawHash = window.location.hash.replace('#/', '').replace('#', '').trim();
    const activeRoute = views.includes(rawHash) ? rawHash : 'home';

    views.forEach(viewId => {
      const el = document.getElementById(`view-${viewId}`);
      if (el) {
        if (viewId === activeRoute) {
          el.classList.remove('hidden');
          el.removeAttribute('aria-hidden');
        } else {
          el.classList.add('hidden');
          el.setAttribute('aria-hidden', 'true');
        }
      }
    });

    navLinks.forEach(link => {
      const targetRoute = link.getAttribute('data-route');
      if (targetRoute === activeRoute) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    if (activeRoute === 'home' && window.refreshTransitionCarousel) {
      setTimeout(window.refreshTransitionCarousel, 50);
    }

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });

    if (mobileDrawer && !mobileDrawer.classList.contains('hidden')) {
      mobileDrawer.classList.add('hidden');
      const mobileBtn = document.getElementById('mobile-menu-btn');
      if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
    }

    updateAnnouncementAndNavTone();
  }

  window.addEventListener('hashchange', handleRoute);
  window.addEventListener('DOMContentLoaded', handleRoute);
  window.addEventListener('scroll', updateAnnouncementAndNavTone, { passive: true });
  handleRoute();
}

// 2. NAVIGATION, SCROLL MOTION, PARALLAX & REVEALS
export function initHeroAndNav() {
  document.documentElement.classList.remove('dark');

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Initialize Lenis smooth scroll when available and motion is allowed
  let lenis = null;
  if (!prefersReducedMotion && typeof window.Lenis === 'function') {
    lenis = new window.Lenis({
      duration: 1.05,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // Blur-to-sharp staggered scroll reveals (trigger once per element)
  const revealEls = document.querySelectorAll('.reveal-el');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('is-revealed'));
  } else {
    const revealObs = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach(el => revealObs.observe(el));
  }

  // Mid-left scroll-to-top button + gentle parallax on Section 4 Smart Glasses float
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  const flagshipStage = document.getElementById('flagship-showcase');
  const flagshipFloat = document.getElementById('flagship-parallax-float');

  function onScrollMotion() {
    if (scrollTopBtn) {
      const heroThreshold = Math.max(420, window.innerHeight * 0.65);
      scrollTopBtn.classList.toggle('is-visible', window.scrollY > heroThreshold);
    }

    if (!prefersReducedMotion && flagshipStage && flagshipFloat) {
      const rect = flagshipStage.getBoundingClientRect();
      if (rect.bottom >= 0 && rect.top <= window.innerHeight) {
        const centerOffset = rect.top + rect.height * 0.5 - window.innerHeight * 0.5;
        const shift = Math.max(-44, Math.min(44, -centerOffset * 0.12));
        flagshipFloat.style.setProperty('--parallax-y', `${shift.toFixed(1)}px`);
      }
    }
  }

  window.addEventListener('scroll', onScrollMotion, { passive: true });
  requestAnimationFrame(onScrollMotion);

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      if (lenis) {
        lenis.scrollTo(0, { force: true, duration: 0.55 });
      } else {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  }

  // Explore chips & Home links opening matching project modal
  document.querySelectorAll('[data-explore-project]').forEach(btn => {
    btn.addEventListener('click', () => {
      const projectId = btn.getAttribute('data-explore-project');
      window.location.hash = '#/projects';
      if (projectId) {
        setTimeout(() => window.openProjectModal(projectId), 80);
      }
    });
  });

  // Hero scroll-down pill -> Section 2 Overview
  const scrollBtn = document.getElementById('hero-scroll-btn');
  if (scrollBtn) {
    scrollBtn.addEventListener('click', () => {
      const nextEl = document.getElementById('home-overview');
      if (nextEl) {
        if (lenis) {
          lenis.scrollTo(nextEl);
        } else {
          nextEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        }
      }
    });
  }

  // Mobile full-screen overlay menu
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileClose = document.getElementById('mobile-menu-close');
  function setMobileMenu(open) {
    if (!mobileDrawer) return;
    mobileDrawer.classList.toggle('hidden', !open);
    if (mobileBtn) mobileBtn.setAttribute('aria-expanded', String(open));
    if (open && mobileClose) {
      requestAnimationFrame(() => mobileClose.focus());
    } else if (!open && mobileBtn && document.activeElement && mobileDrawer.contains(document.activeElement)) {
      mobileBtn.focus();
    }
  }
  if (mobileBtn) {
    mobileBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer && !mobileDrawer.classList.contains('hidden');
      setMobileMenu(!isOpen);
    });
  }
  if (mobileClose) {
    mobileClose.addEventListener('click', () => setMobileMenu(false));
  }
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      setMobileMenu(false);
      closeModal();
    }
  });
}

// 3. PROJECT MODAL / DRAWER CONTROLLER
let lastModalTrigger = null;

export function openProjectModal(projectId) {
  const project = PORTFOLIO_DATA.projects.find(p => p.id === projectId);
  if (!project || !modalContent || !modalOverlay) return;
  lastModalTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  modalContent.innerHTML = `
    <!-- Modal Hero Visual -->
    ${project.image ? `
      <div class="mb-6 rounded-[16px] overflow-hidden border border-[#E3E5EA] dark:border-[#232838] bg-[#0B0D13] shadow-md relative">
        <img src="${project.image}" alt="${project.title}" width="736" height="414" class="w-full h-52 sm:h-64 object-cover">
        <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none"></div>
        <div class="absolute bottom-3 left-4 text-[10px] font-mono text-white/90 bg-black/50 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/10">
          Flagship System Architecture Visual
        </div>
      </div>
    ` : ''}

    <!-- Modal Header -->
    <div class="border-b border-[#E3E5EA] dark:border-[#232838] pb-5 mb-6">
      <div class="flex items-center justify-between gap-2 mb-2">
        <span class="skill-pill skill-pill-neutral text-[10px]">
          ${project.category}
        </span>
        <span class="text-[11px] font-sans font-semibold text-[#55585F] uppercase tracking-wider">
          ● ${project.status}
        </span>
      </div>
      <h2 id="modal-project-title" class="text-2xl sm:text-3xl font-serif text-[#111214] mb-2 leading-tight">
        ${project.title}
      </h2>
      <p class="text-base font-serif text-[#55585F] leading-relaxed">
        ${project.tagline}
      </p>
    </div>

    <!-- Tech Badges -->
    <div class="mb-6">
      <div class="text-[11px] font-sans font-semibold uppercase tracking-wider text-[#9A9DA5] mb-2">Technical Stack & Hardware</div>
      <div class="flex flex-wrap gap-1.5">
        ${project.tech.map(t => `<span class="px-2.5 py-1 rounded-full bg-[#F4F5F7] border border-[#E3E5EA] text-[#111214] text-xs font-medium">${t}</span>`).join('')}
      </div>
    </div>

    <!-- Problem & Solution Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div class="bg-[#EEEEEE] border border-[#E0E0E0] rounded-[12px] p-4">
        <div class="text-[11px] font-sans font-medium uppercase tracking-wider text-[#111111] mb-1.5">
          The Engineering Problem
        </div>
        <p class="text-xs text-[#555555] leading-relaxed">
          ${project.problem}
        </p>
      </div>

      <div class="bg-[#EEEEEE] border border-[#E0E0E0] rounded-[12px] p-4">
        <div class="text-[11px] font-sans font-medium uppercase tracking-wider text-[#065CB8] mb-1.5">
          The Proposed Architecture
        </div>
        <p class="text-xs text-[#555555] leading-relaxed">
          ${project.solution}
        </p>
      </div>
    </div>

    <!-- Architecture Diagram -->
    <div class="mb-6">
      <div class="text-[11px] font-sans font-semibold uppercase tracking-wider text-[#9A9DA5] mb-2">System Architecture & Data Flow</div>
      <div class="bg-[#F4F5F7] border border-[#E3E5EA] rounded-[12px] p-4 overflow-x-auto text-[11px] font-mono text-[#111214] whitespace-pre leading-snug">
${project.architectureAscii}
      </div>
    </div>

    <!-- Key Challenges & Engineering Solutions -->
    <div class="mb-6">
      <div class="text-[11px] font-sans font-semibold uppercase tracking-wider text-[#9A9DA5] mb-2">Key Engineering Challenges Overcome</div>
      <div class="space-y-3">
        ${project.challenges.map(c => `
          <div class="border-l-2 border-[#2F5BFF] pl-3 py-0.5">
            <div class="text-xs font-semibold text-[#111214] mb-0.5">${c.issue}</div>
            <div class="text-xs text-[#55585F] leading-relaxed">${c.resolution}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Implemented vs Planned -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
      <div class="bg-[#F4F5F7] border border-[#E3E5EA] rounded-[12px] p-4">
        <div class="text-xs font-sans font-semibold text-[#111214] mb-2">Verified in Current Prototype</div>
        <ul class="text-xs text-[#55585F] space-y-1.5">
          ${project.implemented.map(i => `<li class="flex items-start gap-1.5"><span class="text-[#2F5BFF] font-bold">✓</span> ${i}</li>`).join('')}
        </ul>
      </div>

      <div class="bg-[#F4F5F7] border border-[#E3E5EA] rounded-[12px] p-4">
        <div class="text-xs font-sans font-semibold text-[#111214] mb-2">Planned in Next Revision</div>
        <ul class="text-xs text-[#55585F] space-y-1.5">
          ${project.planned.map(p => `<li class="flex items-start gap-1.5"><span class="text-[#2F5BFF]">→</span> ${p}</li>`).join('')}
        </ul>
      </div>
    </div>

    <!-- Key Learnings -->
    <div class="bg-[#F4F5F7] border border-[#E3E5EA] rounded-[12px] p-4 mb-6">
      <div class="text-xs font-sans font-semibold text-[#111214] mb-1">Key Engineering Takeaways</div>
      <p class="text-xs text-[#55585F] leading-relaxed">${project.learnings}</p>
    </div>

    <!-- Footer Actions -->
    <div class="flex items-center justify-between pt-4 border-t border-[#E3E5EA]">
      <div class="text-xs font-sans text-[#595959]">Source Repository: Confirmed on Request</div>
      <button id="modal-close-btn" type="button" onclick="window.closeModal()" class="btn-primary text-xs !py-2 !px-4">
        Close Case Study ✕
      </button>
    </div>
  `;

  modalOverlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  const closeBtn = document.getElementById('modal-close-btn');
  if (closeBtn) {
    requestAnimationFrame(() => closeBtn.focus());
  }
}

export function closeModal() {
  if (modalOverlay && !modalOverlay.classList.contains('hidden')) {
    modalOverlay.classList.add('hidden');
    document.body.style.overflow = 'auto';
    if (lastModalTrigger && lastModalTrigger.isConnected) {
      lastModalTrigger.focus();
    }
    lastModalTrigger = null;
  }
}
if (modalOverlay) {
  modalOverlay.addEventListener('click', e => {
    if (e.target === modalOverlay) closeModal();
  });
}
window.closeModal = closeModal;
window.openProjectModal = openProjectModal;

// 4. TOAST NOTIFICATION UTILITY
export function showToast(msg) {
  const existing = document.getElementById('portfolio-toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.id = 'portfolio-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.className = 'fixed bottom-6 right-6 z-50 px-5 py-3 bg-[#111111] text-[#FDFDFD] text-xs font-sans rounded-full flex items-center gap-2 animate-toast border border-white/15';
  toast.innerHTML = `<span class="text-[#6DB3FF] text-sm">✓</span> <span>${msg}</span>`;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 2800);
}
window.showToast = showToast;

// 5. CONTACT FORM HANDLER
export function initContactForm() {
  const form = document.getElementById('contact-form');
  const copyBtn = document.getElementById('copy-email-btn');

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = PORTFOLIO_DATA.profile.email;
      let copied = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch (_) {
          copied = false;
        }
      }
      if (!copied) {
        try {
          const ta = document.createElement('textarea');
          ta.value = email;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        } catch (_) { }
      }
      showToast('Email address copied to clipboard!');
    });
  }

  if (form) {
    const statusBox = document.getElementById('form-dispatch-status');
    const statusNote = document.getElementById('form-dispatch-note');
    const mailtoLink = document.getElementById('form-mailto-link');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('form-name')?.value || 'Guest').trim();
      const email = (document.getElementById('form-email')?.value || '').trim();
      const typeEl = document.getElementById('form-type');
      const inquiryLabel = typeEl?.options?.[typeEl.selectedIndex]?.text || 'General Inquiry';
      const msg = (document.getElementById('form-message')?.value || '').trim();

      const subject = encodeURIComponent(`[Portfolio Inquiry] ${inquiryLabel} — ${name}`);
      const body = encodeURIComponent(`From: ${name} (${email})\nType: ${inquiryLabel}\n\n${msg}`);
      const mailtoHref = `mailto:${PORTFOLIO_DATA.profile.email}?subject=${subject}&body=${body}`;

      if (mailtoLink) mailtoLink.setAttribute('href', mailtoHref);
      if (statusNote) {
        statusNote.textContent = `Draft ready for ${name}: static hosting has no server mailer, so use the mailto link below to send via your email app.`;
      }
      if (statusBox) statusBox.classList.remove('hidden');

      showToast(`Email draft prepared for ${PORTFOLIO_DATA.profile.email}.`);
      form.reset();
    });
  }
}

// 7. INITIALIZATION ENTRY POINT
document.addEventListener('DOMContentLoaded', () => {
  let lanyardInitialized = false;
  let terminalInitialized = false;

  function ensureRouteModules() {
    const h = window.location.hash;
    if (!lanyardInitialized && h.includes('about')) {
      lanyardInitialized = true;
      initLanyardBadge();
    }
    if (!terminalInitialized && h.includes('skills')) {
      terminalInitialized = true;
      initTerminal();
    }
  }

  initRouter();
  initHeroAndNav();
  initContactForm();
  ensureRouteModules();
  window.addEventListener('hashchange', ensureRouteModules);

  const scheduleIdle = window.requestIdleCallback || (cb => setTimeout(cb, 250));
  scheduleIdle(() => {
    if (!terminalInitialized) {
      terminalInitialized = true;
      initTerminal();
    }
    if (!lanyardInitialized) {
      lanyardInitialized = true;
      initLanyardBadge();
    }
    initTelemetryMotion();
    initTransitionCarousel();
  });
});
