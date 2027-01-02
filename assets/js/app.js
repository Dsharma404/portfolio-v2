// Deepak Sharma Portfolio - Core SPA Client Router & Controller
import { PORTFOLIO_DATA } from './content-data.js';

// DOM Element references
const views = ['home', 'about', 'projects', 'experience', 'skills', 'contact'];
const navLinks = document.querySelectorAll('.nav-link');
const mobileDrawer = document.getElementById('mobile-drawer');
const modalOverlay = document.getElementById('project-modal');
const modalContent = document.getElementById('modal-body-content');

let scrollRafPending = false;
let currentActiveRoute = 'home';
let revealSweepFn = null;

function updateAnnouncementAndNavTone() {
  const announcementPill = document.getElementById('hero-announcement');
  const siteNav = document.getElementById('site-nav');

  // Batch DOM reads before class mutations
  const scrollY = window.scrollY;
  let detectedTone = 'light';
  if (siteNav) {
    const probeY = 44;
    const bands = document.querySelectorAll('[data-nav-tone]');
    for (const band of bands) {
      if (band.closest('section.hidden')) continue;
      const rect = band.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom >= probeY) {
        detectedTone = band.getAttribute('data-nav-tone') || 'light';
        break;
      }
    }
  }

  if (announcementPill) {
    const showPill = currentActiveRoute === 'home' && scrollY < 48;
    announcementPill.classList.toggle('is-hidden', !showPill);
  }
  if (siteNav) {
    siteNav.classList.remove('nav-tone-light', 'nav-tone-dark', 'nav-tone-blue');
    siteNav.classList.add(`nav-tone-${detectedTone}`);
  }
}

// 1. ROUTER & ADAPTIVE NAV CONTROLLER
export function initRouter() {
  function handleRoute(isInitial = false) {
    const rawHash = window.location.hash || '';
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Handle bare in-page fragment links (#main-content, #about-narrative) without hijacking the active SPA view
    if (rawHash.startsWith('#') && !rawHash.startsWith('#/') && rawHash !== '#') {
      const targetId = rawHash.slice(1);
      const targetEl = document.getElementById(targetId);
      if (targetEl && !views.includes(targetId)) {
        targetEl.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
        if (typeof targetEl.focus === 'function') {
          targetEl.focus({ preventScroll: true });
        }
        if (revealSweepFn) {
          requestAnimationFrame(revealSweepFn);
          setTimeout(revealSweepFn, 120);
        }
        return;
      }
    }

    const cleanedRoute = rawHash.replace('#/', '').replace('#', '').trim();
    const activeRoute = views.includes(cleanedRoute) ? cleanedRoute : 'home';
    currentActiveRoute = activeRoute;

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

    if (!isInitial) {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    }

    if (mobileDrawer && !mobileDrawer.classList.contains('hidden')) {
      mobileDrawer.classList.add('hidden');
      const mobileBtn = document.getElementById('mobile-menu-btn');
      if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
    }

    updateAnnouncementAndNavTone();
  }

  window.addEventListener('hashchange', () => handleRoute(false));
  handleRoute(true);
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

  // Fail-safe Blur-to-Sharp Scroll Reveals:
  // Visible by default; hide only elements strictly below the viewport once JS runs,
  // trigger slightly before entering viewport (rootMargin bottom +120px), and reveal on fast scroll / anchor jumps.
  const revealEls = Array.from(document.querySelectorAll('.reveal-el'));
  const REVEAL_PRELOAD_PX = 120;

  function sweepReveals(observer) {
    const triggerBottom = window.innerHeight + REVEAL_PRELOAD_PX;
    for (const el of revealEls) {
      if (el.classList.contains('is-revealed') || el.closest('section.hidden')) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= triggerBottom) {
        el.classList.add('is-revealed');
        if (observer) observer.unobserve(el);
      }
    }
  }

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('is-revealed'));
    revealSweepFn = null;
  } else {
    document.documentElement.classList.add('js-reveal-ready');
    const revealObs = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: `0px 0px ${REVEAL_PRELOAD_PX}px 0px` }
    );

    const initialBottom = window.innerHeight + REVEAL_PRELOAD_PX;
    revealEls.forEach(el => {
      if (el.closest('section.hidden')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= initialBottom) {
        // Already visible or passed on reload mid-page: keep immediately visible
        el.classList.add('is-revealed');
      } else {
        el.classList.add('reveal-armed');
        revealObs.observe(el);
      }
    });

    revealSweepFn = () => sweepReveals(revealObs);
  }

  // Mid-left scroll-to-top button + gentle parallax on Section 4 Smart Glasses float
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  const flagshipStage = document.getElementById('flagship-showcase');
  const flagshipFloat = document.getElementById('flagship-parallax-float');

  function onScrollMotion() {
    const scrollY = window.scrollY;
    const viewportH = window.innerHeight;
    let parallaxShift = null;

    if (!prefersReducedMotion && flagshipStage && flagshipFloat) {
      const rect = flagshipStage.getBoundingClientRect();
      if (rect.bottom >= 0 && rect.top <= viewportH) {
        const centerOffset = rect.top + rect.height * 0.5 - viewportH * 0.5;
        parallaxShift = Math.max(-44, Math.min(44, -centerOffset * 0.12));
      }
    }

    if (revealSweepFn) revealSweepFn();
    updateAnnouncementAndNavTone();

    if (scrollTopBtn) {
      const heroThreshold = Math.max(420, viewportH * 0.65);
      scrollTopBtn.classList.toggle('is-visible', scrollY > heroThreshold);
    }
    if (parallaxShift !== null && flagshipFloat) {
      flagshipFloat.style.setProperty('--parallax-y', `${parallaxShift.toFixed(1)}px`);
    }
  }

  window.addEventListener('scroll', () => {
    if (!scrollRafPending) {
      scrollRafPending = true;
      requestAnimationFrame(() => {
        scrollRafPending = false;
        onScrollMotion();
      });
    }
  }, { passive: true });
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
      <div class="mb-6 overflow-hidden border border-black/10 bg-[#171717] relative">
        <img src="${project.image}" alt="${project.title}" width="736" height="414" class="w-full h-52 sm:h-64 object-cover">
        <div class="px-3 py-1.5 bg-[#171717] text-[11px] font-mono text-[#A6A6AA]">
          Flagship System Architecture Visual
        </div>
      </div>
    ` : ''}

    <!-- Modal Header -->
    <div class="border-b border-black/15 pb-5 mb-6">
      <div class="flex items-center justify-between gap-2 mb-2">
        <span class="skill-pill skill-pill-neutral text-[11px]">
          ${project.category}
        </span>
        <span class="text-[11px] font-sans font-medium text-[#595959] uppercase tracking-wider">
          ${project.status}
        </span>
      </div>
      <h2 id="modal-project-title" class="text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-[#111111] mb-2 leading-tight">
        ${project.title}
      </h2>
      <p class="text-[16px] text-[#595959] leading-relaxed">
        ${project.tagline}
      </p>
    </div>

    <!-- Tech Badges -->
    <div class="mb-6">
      <div class="text-[11px] font-sans font-medium uppercase tracking-wider text-[#595959] mb-2">Technical Stack &amp; Hardware</div>
      <div class="flex flex-wrap gap-1.5">
        ${project.tech.map(t => `<span class="skill-pill skill-pill-neutral">${t}</span>`).join('')}
      </div>
    </div>

    <!-- Problem & Solution Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div class="bg-[#EEEEEE] border border-black/10 rounded-[12px] p-5">
        <div class="text-[11px] font-sans font-medium uppercase tracking-wider text-[#111111] mb-1.5">
          The Engineering Problem
        </div>
        <p class="text-[15px] text-[#595959] leading-relaxed">
          ${project.problem}
        </p>
      </div>

      <div class="bg-[#EEEEEE] border border-black/10 rounded-[12px] p-5">
        <div class="text-[11px] font-sans font-medium uppercase tracking-wider text-[#065CB8] mb-1.5">
          The Proposed Architecture
        </div>
        <p class="text-[15px] text-[#595959] leading-relaxed">
          ${project.solution}
        </p>
      </div>
    </div>

    <!-- Architecture Diagram -->
    <div class="mb-6">
      <div class="text-[11px] font-sans font-medium uppercase tracking-wider text-[#595959] mb-2">System Architecture &amp; Data Flow</div>
      <div class="bg-[#EEEEEE] border border-black/10 rounded-[12px] p-4 overflow-x-auto text-[12px] font-mono text-[#111111] whitespace-pre leading-snug">
${project.architectureAscii}
      </div>
    </div>

    <!-- Key Challenges & Engineering Solutions -->
    <div class="mb-6">
      <div class="text-[11px] font-sans font-medium uppercase tracking-wider text-[#595959] mb-3">Key Engineering Challenges Overcome</div>
      <div class="divide-y divide-black/10 border-t border-b border-black/10">
        ${project.challenges.map(c => `
          <div class="py-3">
            <div class="text-[15px] font-medium text-[#111111] mb-1">${c.issue}</div>
            <p class="text-[15px] text-[#595959] leading-relaxed">${c.resolution}</p>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Implemented vs Planned -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
      <div class="bg-[#EEEEEE] border border-black/10 rounded-[12px] p-4">
        <div class="text-[13px] font-sans font-medium text-[#111111] mb-2">Verified in Current Prototype</div>
        <ul class="text-[14px] text-[#595959] space-y-1.5">
          ${project.implemented.map(i => `<li class="flex items-start gap-1.5"><span class="text-[#065CB8] font-bold">✓</span> ${i}</li>`).join('')}
        </ul>
      </div>

      <div class="bg-[#EEEEEE] border border-black/10 rounded-[12px] p-4">
        <div class="text-[13px] font-sans font-medium text-[#111111] mb-2">Planned in Next Revision</div>
        <ul class="text-[14px] text-[#595959] space-y-1.5">
          ${project.planned.map(p => `<li class="flex items-start gap-1.5"><span class="text-[#065CB8]">→</span> ${p}</li>`).join('')}
        </ul>
      </div>
    </div>

    <!-- Key Learnings -->
    <div class="bg-[#EEEEEE] border border-black/10 rounded-[12px] p-5 mb-6">
      <div class="text-[13px] font-sans font-medium text-[#111111] mb-1">Key Engineering Takeaways</div>
      <p class="text-[15px] text-[#595959] leading-relaxed">${project.learnings}</p>
    </div>

    <!-- Footer Actions -->
    <div class="flex items-center justify-between pt-4 border-t border-black/15">
      <div class="text-[13px] font-sans text-[#595959]">Source Repository: Confirmed on Request</div>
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
          copied = Boolean(document.execCommand('copy'));
          ta.remove();
        } catch (_) {
          copied = false;
        }
      }
      showToast(copied ? 'Email address copied to clipboard!' : `Copy manually: ${email}`);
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
  let lanyardPromise = null;
  let terminalPromise = null;

  function loadTerminal() {
    if (!terminalPromise) {
      terminalPromise = import('./terminal.js').then(({ initTerminal }) => {
        initTerminal();
      });
    }
    return terminalPromise;
  }

  function loadLanyard() {
    if (!lanyardPromise) {
      lanyardPromise = import('./lanyard-badge.js').then(({ initLanyardBadge }) => {
        initLanyardBadge();
      });
    }
    return lanyardPromise;
  }

  // Queue commands invoked before #/skills terminal finishes lazy-loading
  window.runTerminalCommand = (cmdText) => {
    loadTerminal().then(() => {
      if (typeof window.__execTerminalCommand === 'function') {
        window.__execTerminalCommand(cmdText);
      }
    });
  };

  function ensureRouteModules() {
    const h = window.location.hash;
    if (h.includes('about')) loadLanyard();
    if (h.includes('skills')) loadTerminal();
  }

  initRouter();
  initHeroAndNav();
  initContactForm();
  ensureRouteModules();
  window.addEventListener('hashchange', ensureRouteModules);
});
