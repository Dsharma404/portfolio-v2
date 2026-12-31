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
const themeToggleBtn = document.getElementById('theme-toggle');
const modalOverlay = document.getElementById('project-modal');
const modalContent = document.getElementById('modal-body-content');

// 1. ROUTER: Hash-based Navigation Controller
export function initRouter() {
  function handleRoute() {
    const rawHash = window.location.hash.replace('#/', '').replace('#', '').trim();
    const activeRoute = views.includes(rawHash) ? rawHash : 'home';

    // Toggle active view sections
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

    // Update nav link active states
    navLinks.forEach(link => {
      const targetRoute = link.getAttribute('data-route');
      if (targetRoute === activeRoute) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Refresh interactive transition carousel if on home view
    if (activeRoute === 'home' && window.refreshTransitionCarousel) {
      setTimeout(window.refreshTransitionCarousel, 50);
    }

    // Scroll to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Close mobile drawer if open
    if (mobileDrawer && !mobileDrawer.classList.contains('hidden')) {
      mobileDrawer.classList.add('hidden');
    }
  }

  window.addEventListener('hashchange', handleRoute);
  window.addEventListener('DOMContentLoaded', handleRoute);
  handleRoute();
}

// 2. THEME CONTROLLER (Light: Paper & Ink | Dark: Obsidian & Silver Ink)
export function initTheme() {
  const systemPrefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const savedTheme = localStorage.getItem('deepak_portfolio_theme') || (systemPrefersDark ? 'dark' : 'light');
  applyTheme(savedTheme, false);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const isDark = document.documentElement.classList.contains('dark');
      const newTheme = isDark ? 'light' : 'dark';
      applyTheme(newTheme, true);
      localStorage.setItem('deepak_portfolio_theme', newTheme);
    });
  }

  // Listen to OS theme changes if user hasn't explicitly set a preference
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
      if (!localStorage.getItem('deepak_portfolio_theme')) {
        applyTheme(e.matches ? 'dark' : 'light', true);
      }
    });
  }

  function applyTheme(theme, animate = false) {
    if (animate) {
      document.documentElement.classList.add('theme-transition');
    }
    
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      if (themeToggleBtn) {
        themeToggleBtn.innerHTML = '☀️';
        themeToggleBtn.title = 'Switch to Light Theme';
      }
    } else {
      document.documentElement.classList.remove('dark');
      if (themeToggleBtn) {
        themeToggleBtn.innerHTML = '🌙';
        themeToggleBtn.title = 'Switch to Dark Theme';
      }
    }

    if (animate) {
      setTimeout(() => {
        document.documentElement.classList.remove('theme-transition');
      }, 300);
    }
  }
}

// 3. PROJECT MODAL / DRAWER CONTROLLER
export function openProjectModal(projectId) {
  const project = PORTFOLIO_DATA.projects.find(p => p.id === projectId);
  if (!project || !modalContent || !modalOverlay) return;

  modalContent.innerHTML = `
    <!-- Modal Hero Visual -->
    ${project.image ? `
      <div class="mb-6 rounded-[16px] overflow-hidden border border-[#E3E5EA] dark:border-[#232838] bg-[#0B0D13] shadow-md relative">
        <img src="${project.image}" alt="${project.title}" class="w-full h-52 sm:h-64 object-cover">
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
      <h2 class="text-2xl sm:text-3xl font-serif text-[#111214] mb-2 leading-tight">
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
      <div class="bg-[#F4F5F7] border border-[#E3E5EA] rounded-[12px] p-4">
        <div class="text-[11px] font-sans font-semibold uppercase tracking-wider text-[#E8244C] mb-1.5 flex items-center gap-1.5">
          <span>⚠️</span> The Engineering Problem
        </div>
        <p class="text-xs text-[#55585F] leading-relaxed">
          ${project.problem}
        </p>
      </div>

      <div class="bg-[#F4F5F7] border border-[#E3E5EA] rounded-[12px] p-4">
        <div class="text-[11px] font-sans font-semibold uppercase tracking-wider text-[#2F5BFF] mb-1.5 flex items-center gap-1.5">
          <span>✅</span> The Proposed Architecture
        </div>
        <p class="text-xs text-[#55585F] leading-relaxed">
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
      <div class="text-xs font-sans text-[#9A9DA5]">Source Repository: Confirmed on Request</div>
      <button onclick="window.closeModal()" class="btn-primary text-xs !py-2 !px-4">
        Close Case Study ✕
      </button>
    </div>
  `;

  modalOverlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

export function closeModal() {
  if (modalOverlay) {
    modalOverlay.classList.add('hidden');
    document.body.style.overflow = 'auto';
  }
}
window.closeModal = closeModal;
window.openProjectModal = openProjectModal;

// 4. TOAST NOTIFICATION UTILITY
export function showToast(msg) {
  const toast = document.createElement('div');
  toast.className = 'fixed bottom-6 right-6 z-50 px-5 py-3 bg-[#111214] text-white text-xs font-sans rounded-full shadow-2xl flex items-center gap-2 animate-toast border border-[#E3E5EA]/20';
  toast.innerHTML = `<span class="text-[#2F5BFF] text-sm">✓</span> <span>${msg}</span>`;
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
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(PORTFOLIO_DATA.profile.email);
      showToast('Email address copied to clipboard!');
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('form-name')?.value || 'Guest';
      showToast(`Thank you, ${name}! Your inquiry has been dispatched.`);
      form.reset();
    });
  }
}

// 7. INITIALIZATION ENTRY POINT
document.addEventListener('DOMContentLoaded', () => {
  initRouter();
  initTheme();
  initTerminal();
  initLanyardBadge();
  initTelemetryMotion();
  initTransitionCarousel();
  initContactForm();

  const mobileBtn = document.getElementById('mobile-menu-btn');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      mobileDrawer.classList.toggle('hidden');
    });
  }
});
