/**
 * Transition Carousel 2 (AbuZeid / Awwwards Motion Graphics Interaction)
 * Customized for Deepak Sharma's Flagship Engineering Systems.
 * Features:
 * 1. 3D Orbital Ring Carousel with central 'Works 26' text.
 * 2. Vertical Connected Carousel Stream with dynamic elastic liquid morphing bridge.
 * 3. Seamless morphing transition between Ring Mode and Vertical Stream Mode.
 * 4. High-DPI 60 FPS Canvas 2D + SVG elastic splines, zero dependencies.
 * 5. Full dual-theme adaptation (Light Paper & Dark Obsidian).
 */

export const CAROUSEL_PROJECTS = [
  {
    id: 'smart-glasses',
    num: '01',
    title: 'ESP32-S3 AI Smart Glasses',
    shortTitle: 'Smart Glasses',
    category: 'Embedded AI',
    year: '2026',
    tagline: '7th Sem Final Year Project (29-6-2026 to 30-11-2026) — Wearable edge AI hardware prototype with FreeRTOS & cloud multimodal inference.',
    color: '#E8244C',
    colorDark: '#FF3864',
    thumbIcon: '👓',
    image: 'assets/images/carousel/tc_01_smart_glasses.jpg',
    techStack: 'ESP32-S3 · FreeRTOS · OV2640 · PSRAM DMA'
  },
  {
    id: 'agentic-mcp',
    num: '02',
    title: 'Agentic AI & Custom MCP Server',
    shortTitle: 'MCP Server',
    category: 'Agentic Systems',
    year: '2024',
    tagline: 'Standardized tool-calling infrastructure conforming to Model Context Protocol.',
    color: '#2F8DF5',
    colorDark: '#38BDF8',
    thumbIcon: '🤖',
    image: 'assets/images/carousel/tc_02_agentic_mcp.jpg',
    techStack: 'Python · FastAPI · JSON-RPC 2.0 · LLM Tools'
  },
  {
    id: 'iiot-telemetry',
    num: '03',
    title: 'Industrial IoT Telemetry Platform',
    shortTitle: 'IoT Telemetry',
    category: 'Industrial IoT',
    year: '2024',
    tagline: 'Distributed sensor telemetry pipeline with resilient MQTT & real-time WebSocket dashboard.',
    color: '#2F5BFF',
    colorDark: '#4573FF',
    thumbIcon: '⚡',
    image: 'assets/images/carousel/tc_03_iiot_telemetry.jpg',
    techStack: 'ESP8266 · MQTT · WebSockets · Next.js · C++'
  },
  {
    id: 'fullstack-saas',
    num: '04',
    title: 'Production Full-Stack SaaS Platform',
    shortTitle: 'Full-Stack SaaS',
    category: 'Full-Stack Web',
    year: '2024',
    tagline: 'Scalable multi-tenant web application with Next.js App Router & type-safe APIs.',
    color: '#10B981',
    colorDark: '#34D399',
    thumbIcon: '🌐',
    image: 'assets/images/carousel/tc_04_fullstack_saas.jpg',
    techStack: 'Next.js 14 · TypeScript · Express · MongoDB'
  },
  {
    id: 'anomaly-detection',
    num: '05',
    title: 'Multivariate Anomaly Engine',
    shortTitle: 'Anomaly Engine',
    category: 'Machine Learning',
    year: '2023',
    tagline: 'Time-series sensor telemetry anomaly detection using Scikit-learn Isolation Forests.',
    color: '#F59E0B',
    colorDark: '#FBBF24',
    thumbIcon: '📊',
    image: 'assets/images/carousel/tc_05_anomaly_detection.jpg',
    techStack: 'Scikit-learn · Python · NumPy · DSP Filters'
  }
];

// Preload Project Artwork Images for 60 FPS Canvas Rendering
const projectImages = {};
CAROUSEL_PROJECTS.forEach(p => {
  if (p.image) {
    const img = new Image();
    img.src = p.image;
    projectImages[p.id] = img;
  }
});

export function initTransitionCarousel() {
  const container = document.getElementById('transition-carousel-container');
  const canvas = document.getElementById('transition-carousel-canvas');
  if (!container || !canvas) return;

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = window.devicePixelRatio || 1;
  let animId = null;
  let isRunning = false;

  // Carousel State Machine
  // mode: 'ring' (0.0) | 'vertical' (1.0)
  let currentMode = 'vertical'; // Default to vertical stream as shown in user's video highlight, can toggle to ring
  let morphProgress = 1.0;     // 0 = full ring, 1 = full vertical
  let targetMorph = 1.0;

  // Ring mode state
  let ringAngle = 0;
  let targetRingAngle = 0;
  let ringVelocity = 0;

  // Vertical mode state
  let activeIndex = 0;
  let scrollY = 0;
  let targetScrollY = 0;
  let scrollVelocity = 0;

  // Drag interaction state
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;
  let dragDistance = 0;

  // DOM Elements for Labels
  const labelIndex = document.getElementById('tc-label-index');
  const labelTitle = document.getElementById('tc-label-title');
  const labelCategory = document.getElementById('tc-label-category');
  const labelYear = document.getElementById('tc-label-year');
  const toggleBtn = document.getElementById('tc-mode-toggle');
  const listItems = document.querySelectorAll('.tc-index-item');

  // Resize handler
  function resize() {
    const rect = container.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    if (width === 0 || height === 0) return;

    dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resize);
  window.refreshTransitionCarousel = resize;
  resize();

  // Helper: Theme colors
  function getThemeColors() {
    const isDark = document.documentElement.classList.contains('dark');
    return isDark ? {
      bg: '#0D0F14',
      stageBg: '#13161F',
      cardBg: '#161923',
      cardBorder: 'rgba(255, 255, 255, 0.12)',
      textMain: '#F3F5F9',
      textMuted: '#9EA5B5',
      textDim: '#656C7D',
      connectorGlow: 'rgba(69, 115, 255, 0.35)',
      cardShadow: '0 24px 60px rgba(0, 0, 0, 0.7)'
    } : {
      bg: '#FFFFFF',
      stageBg: '#F8F9FB',
      cardBg: '#FFFFFF',
      cardBorder: '#E3E5EA',
      textMain: '#111214',
      textMuted: '#55585F',
      textDim: '#9A9DA5',
      connectorGlow: 'rgba(47, 91, 255, 0.2)',
      cardShadow: '0 24px 60px rgba(20, 24, 40, 0.12)'
    };
  }

  // Update DOM Labels based on active project
  function updateLabels() {
    const p = CAROUSEL_PROJECTS[activeIndex];
    if (!p) return;

    if (labelIndex) labelIndex.innerText = p.num;
    if (labelTitle) labelTitle.innerText = p.title;
    if (labelCategory) labelCategory.innerText = p.category;
    if (labelYear) labelYear.innerText = p.year;

    // Update right sidebar active item
    listItems.forEach((item, idx) => {
      if (idx === activeIndex) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }

  // Stream Spacing Helper
  function getStreamSpacing() {
    return getCardDimensions().h + 90;
  }

  // Set active project index
  function setActiveIndex(idx, immediate = false) {
    if (idx < 0) idx = 0;
    if (idx >= CAROUSEL_PROJECTS.length) idx = CAROUSEL_PROJECTS.length - 1;
    activeIndex = idx;
    targetScrollY = activeIndex * getStreamSpacing();

    if (immediate) {
      scrollY = targetScrollY;
    }
    updateLabels();
  }

  // Mode Toggle Handler
  function toggleMode() {
    if (currentMode === 'ring') {
      currentMode = 'vertical';
      targetMorph = 1.0;
      targetScrollY = activeIndex * getStreamSpacing();
      if (toggleBtn) toggleBtn.innerHTML = '● Switch to 3D Ring';
    } else {
      currentMode = 'ring';
      targetMorph = 0.0;
      targetRingAngle = -activeIndex * (Math.PI * 2 / CAROUSEL_PROJECTS.length);
      if (toggleBtn) toggleBtn.innerHTML = '↕ Switch to Stream';
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', toggleMode);
  }

  // Right-sidebar item click
  listItems.forEach(item => {
    item.addEventListener('click', (e) => {
      const idx = parseInt(item.getAttribute('data-index') || '0', 10);
      setActiveIndex(idx);
      if (currentMode === 'ring') {
        currentMode = 'vertical';
        targetMorph = 1.0;
        if (toggleBtn) toggleBtn.innerHTML = '● Switch to 3D Ring';
      }
    });
  });

  // Card Dimensions
  function getCardDimensions() {
    const isMobile = width < 640;
    const w = isMobile ? Math.min(width * 0.78, 280) : 340;
    const h = isMobile ? Math.min(height * 0.52, 190) : 220;
    return { w, h, isMobile };
  }

  let wasDragging = false;

  // Pointer / Drag Events
  container.addEventListener('pointerdown', (e) => {
    if (e.target && e.target.closest('button, a, input, .tc-index-item')) {
      return;
    }
    isDragging = true;
    wasDragging = false;
    startX = e.clientX;
    startY = e.clientY;
    lastX = e.clientX;
    lastY = e.clientY;
    dragDistance = 0;
    try {
      container.setPointerCapture(e.pointerId);
    } catch (_) {}
  });

  container.addEventListener('pointermove', (e) => {
    if (!isDragging) return;

    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    dragDistance += Math.abs(dx) + Math.abs(dy);
    if (dragDistance > 6) {
      wasDragging = true;
    }

    if (currentMode === 'ring') {
      targetRingAngle += (dx * 0.008);
      ringVelocity = dx * 0.008;
    } else {
      targetScrollY -= dy * 1.25;
      scrollVelocity = -dy * 1.25;
    }
  });

  container.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;

    // Snap to nearest project in vertical mode
    if (currentMode === 'vertical') {
      const cardSpacing = getStreamSpacing();
      let nearest = Math.round(targetScrollY / cardSpacing);
      if (nearest < 0) nearest = 0;
      if (nearest >= CAROUSEL_PROJECTS.length) nearest = CAROUSEL_PROJECTS.length - 1;
      setActiveIndex(nearest);
    }
  });

  container.addEventListener('pointercancel', () => {
    isDragging = false;
  });

  // Native Click Event for reliable firing across all devices and test runners
  container.addEventListener('click', (e) => {
    if (e.target && e.target.closest('button, a, input, .tc-index-item')) {
      return;
    }
    if (wasDragging) {
      wasDragging = false;
      return;
    }
    handleClick(e);
  });

  // Wheel event for desktop
  container.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (currentMode === 'ring') {
      targetRingAngle -= (e.deltaY * 0.003);
    } else {
      targetScrollY += (e.deltaY * 0.8);
      const cardSpacing = getStreamSpacing();
      let nearest = Math.round(targetScrollY / cardSpacing);
      if (nearest < 0) nearest = 0;
      if (nearest >= CAROUSEL_PROJECTS.length) nearest = CAROUSEL_PROJECTS.length - 1;
      setActiveIndex(nearest);
    }
  }, { passive: false });

  // Click on active card opens modal or selects project
  function handleClick(e) {
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const { w, h } = getCardDimensions();
    const cx = width / 2;
    const cy = height / 2;

    const hit = Math.abs(clickX - cx) <= w * 0.6 && Math.abs(clickY - cy) <= (h * 0.6 + 25);

    // Check if clicked the center active card (including the ↗ View pill)
    if (hit) {
      if (currentMode === 'ring') {
        // Zoom into vertical mode for this project
        toggleMode();
      } else {
        // Open Project Modal Drawer
        const p = CAROUSEL_PROJECTS[activeIndex];
        if (p && window.openProjectModal) {
          window.openProjectModal(p.id);
        }
      }
    }
  }

  // Draw Organic Liquid Elastic Spline (Exact match to video bridge)
  function drawElasticConnector(topCard, botCard, colorTop, colorBot) {
    const topX = topCard.x + topCard.w / 2;
    const topY = topCard.y + topCard.h;
    const botX = botCard.x + botCard.w / 2;
    const botY = botCard.y;
    const dy = botY - topY;

    if (dy <= 0 || dy > height * 1.5) return;

    // Elastic fluid width parameters
    const wBase = 24 * topCard.scale;
    const wMid = Math.max(3, (18 - (dy * 0.045)) * topCard.scale);

    ctx.save();
    ctx.beginPath();

    // Left contour
    ctx.moveTo(topX - wBase / 2, topY - 1);
    ctx.bezierCurveTo(
      topX - wMid / 2, topY + dy * 0.42,
      botX - wMid / 2, botY - dy * 0.42,
      botX - wBase / 2, botY + 1
    );

    // Bottom edge
    ctx.lineTo(botX + wBase / 2, botY + 1);

    // Right contour
    ctx.bezierCurveTo(
      botX + wMid / 2, botY - dy * 0.42,
      topX + wMid / 2, topY + dy * 0.42,
      topX + wBase / 2, topY - 1
    );

    ctx.closePath();

    // Create organic vertical gradient between the two cards' colors
    const grad = ctx.createLinearGradient(0, topY, 0, botY);
    grad.addColorStop(0, colorTop);
    grad.addColorStop(1, colorBot);

    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.85 * morphProgress;
    ctx.shadowColor = colorTop;
    ctx.shadowBlur = 12 * morphProgress;
    ctx.fill();
    ctx.restore();
  }

  // Render a Single Project Card
  function renderCard(p, cardX, cardY, cardW, cardH, scale, opacity, isCurrentActive) {
    if (opacity <= 0.05 || scale <= 0.1) return;

    const colors = getThemeColors();
    const isDark = document.documentElement.classList.contains('dark');
    const pColor = isDark ? p.colorDark : p.color;

    ctx.save();
    ctx.translate(cardX + cardW / 2, cardY + cardH / 2);
    ctx.scale(scale, scale);
    ctx.globalAlpha = opacity;

    const rx = -cardW / 2;
    const ry = -cardH / 2;

    // Card Outer Shadow
    ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.75)' : 'rgba(20, 24, 40, 0.14)';
    ctx.shadowBlur = isCurrentActive ? 32 : 16;
    ctx.shadowOffsetY = isCurrentActive ? 14 : 6;

    // Card Background Box
    ctx.beginPath();
    ctx.roundRect(rx, ry, cardW, cardH, 18);
    ctx.fillStyle = colors.cardBg;
    ctx.fill();

    // Card Border
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = isCurrentActive ? pColor : colors.cardBorder;
    ctx.lineWidth = isCurrentActive ? 2 : 1;
    ctx.stroke();

    // Inner Card Visual Header / Project Graphic Artwork Preview
    const headerH = cardH * 0.58;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rx, ry, cardW, headerH, [18, 18, 0, 0]);
    ctx.clip();

    const img = projectImages[p.id];
    let imageDrawn = false;

    if (img && img.complete && img.naturalWidth > 0) {
      // High-quality cover fit aspect ratio cropping
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const targetRatio = cardW / headerH;
      let sx = 0, sy = 0, sWidth = img.naturalWidth, sHeight = img.naturalHeight;

      if (imgRatio > targetRatio) {
        sHeight = img.naturalHeight;
        sWidth = img.naturalHeight * targetRatio;
        sx = (img.naturalWidth - sWidth) / 2;
        sy = 0;
      } else {
        sWidth = img.naturalWidth;
        sHeight = img.naturalWidth / targetRatio;
        sx = 0;
        sy = (img.naturalHeight - sHeight) / 2;
      }

      ctx.drawImage(img, sx, sy, sWidth, sHeight, rx, ry, cardW, headerH);
      imageDrawn = true;

      // Subtle atmospheric bottom vignette for seamless transition into card body
      const shadeGrad = ctx.createLinearGradient(0, ry + headerH - 36, 0, ry + headerH);
      shadeGrad.addColorStop(0, 'rgba(0,0,0,0)');
      shadeGrad.addColorStop(1, isDark ? 'rgba(22, 25, 35, 0.85)' : 'rgba(255, 255, 255, 0.6)');
      ctx.fillStyle = shadeGrad;
      ctx.fillRect(rx, ry + headerH - 36, cardW, 36);

      // Top corner index tag badge (e.g. 01, 02)
      ctx.save();
      const badgeW = 32;
      const badgeH = 20;
      const badgeX = rx + cardW - badgeW - 12;
      const badgeY = ry + 12;
      ctx.beginPath();
      ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 6);
      ctx.fillStyle = isDark ? 'rgba(13, 15, 20, 0.85)' : 'rgba(255, 255, 255, 0.92)';
      ctx.fill();
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.1)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.font = "600 10px 'Plus Jakarta Sans', monospace";
      ctx.fillStyle = isDark ? '#F3F5F9' : '#111214';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.num, badgeX + badgeW / 2, badgeY + badgeH / 2);
      ctx.restore();
    } else {
      // Fallback Stylized Graphic Backdrop while image loads
      const grad = ctx.createLinearGradient(rx, ry, rx + cardW, ry + headerH);
      if (isDark) {
        grad.addColorStop(0, '#10131B');
        grad.addColorStop(1, '#1A2030');
      } else {
        grad.addColorStop(0, '#F1F4F9');
        grad.addColorStop(1, '#E2E8F0');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(rx, ry, cardW, headerH);

      // Decorative Icon / Graphic Visual
      ctx.font = `${Math.round(40 * (cardW / 340))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.thumbIcon, 0, ry + headerH / 2);

      // Technical Blueprint Line inside preview
      ctx.strokeStyle = pColor;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.arc(0, ry + headerH / 2, 38, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Card Bottom Content Area
    const contentY = ry + headerH + 14;
    ctx.font = `600 ${Math.round(13 * (cardW / 340))}px 'Plus Jakarta Sans', sans-serif`;
    ctx.fillStyle = colors.textMain;
    ctx.textAlign = 'left';
    ctx.fillText(p.title, rx + 16, contentY);

    ctx.font = `500 ${Math.round(10.5 * (cardW / 340))}px 'Plus Jakarta Sans', sans-serif`;
    ctx.fillStyle = colors.textDim;
    ctx.fillText(p.techStack, rx + 16, contentY + 20);

    // Floating '↗ View' Pill Button on Active Card (Exact Match to Video)
    if (isCurrentActive && morphProgress > 0.4) {
      const pillW = 68;
      const pillH = 24;
      const pillX = 0 - pillW / 2;
      const pillY = ry + cardH - 12;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 999);
      ctx.fillStyle = isDark ? '#FFFFFF' : '#111214';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;
      ctx.fill();

      ctx.font = "600 10px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = isDark ? '#111214' : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText("↗ View", 0, pillY + pillH / 2);
      ctx.restore();
    }

    ctx.restore();
  }

  // Main Render Loop
  function render() {
    if (!isRunning) return;
    if (width === 0 || height === 0) {
      resize();
      if (width === 0 || height === 0) {
        animId = requestAnimationFrame(render);
        return;
      }
    }

    // Smooth physics interpolation
    morphProgress += (targetMorph - morphProgress) * 0.12;
    ringAngle += (targetRingAngle - ringAngle) * 0.1;
    scrollY += (targetScrollY - scrollY) * 0.12;

    const colors = getThemeColors();
    ctx.fillStyle = colors.stageBg;
    ctx.fillRect(0, 0, width, height);

    const { w: cardW, h: cardH } = getCardDimensions();
    const cx = width / 2;
    const cy = height / 2;
    const N = CAROUSEL_PROJECTS.length;

    // Center Stage "Works '26" Title in Ring Mode
    if (morphProgress < 0.8) {
      ctx.save();
      ctx.globalAlpha = (1 - morphProgress) * 0.9;
      ctx.font = "400 clamp(32px, 5vw, 44px) 'Instrument Serif', Georgia, serif";
      ctx.fillStyle = colors.textMain;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText("Works '26", cx, cy - 8);

      ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = colors.textDim;
      ctx.fillText("05 FLAGSHIP SYSTEMS · CLICK CARD TO EXPAND", cx, cy + 22);
      ctx.restore();
    }

    // Calculate Coordinates for all Cards in both Ring and Vertical configurations
    const cardPositions = [];

    const ringRadiusX = Math.min(width * 0.36, 210);
    const ringRadiusY = Math.min(height * 0.34, 150);
    const streamSpacing = getStreamSpacing();

    // In Ring mode, track front-most card for labels
    if (currentMode === 'ring' && morphProgress < 0.2) {
      let maxDepth = -999;
      let frontIdx = activeIndex;
      for (let i = 0; i < N; i++) {
        const angle = ringAngle + (i * (Math.PI * 2 / N));
        const depth = Math.sin(angle);
        if (depth > maxDepth) {
          maxDepth = depth;
          frontIdx = i;
        }
      }
      if (frontIdx !== activeIndex) {
        activeIndex = frontIdx;
        updateLabels();
      }
    }

    for (let i = 0; i < N; i++) {
      const p = CAROUSEL_PROJECTS[i];

      // 1. Ring coordinates
      const angle = ringAngle + (i * (Math.PI * 2 / N));
      const rx = cx + Math.cos(angle) * ringRadiusX - cardW / 2;
      const ry = cy + Math.sin(angle) * ringRadiusY - cardH / 2;
      const depth = (Math.sin(angle) + 1) / 2; // 0 (far) to 1 (near)
      const rScale = 0.58 + depth * 0.42;
      const rOpacity = 0.45 + depth * 0.55;

      // 2. Vertical stream coordinates
      const vx = cx - cardW / 2;
      const vy = cy + (i * streamSpacing) - scrollY - cardH / 2;
      const distFromCenter = Math.abs(vy + cardH / 2 - cy);
      const vScale = Math.max(0.68, 1 - (distFromCenter / (height * 1.4)));
      const vOpacity = Math.max(0.2, 1 - (distFromCenter / (height * 0.85)));

      // 3. Interpolated coordinates
      const x = rx * (1 - morphProgress) + vx * morphProgress;
      const y = ry * (1 - morphProgress) + vy * morphProgress;
      const scale = rScale * (1 - morphProgress) + vScale * morphProgress;
      const opacity = rOpacity * (1 - morphProgress) + vOpacity * morphProgress;
      const isCurrentActive = (i === activeIndex);

      cardPositions.push({
        project: p,
        index: i,
        x, y,
        w: cardW,
        h: cardH,
        scale,
        opacity,
        isCurrentActive,
        depth
      });
    }

    // Draw Elastic Morphing Spline Connectors in Vertical Stream Mode
    if (morphProgress > 0.15) {
      for (let i = 0; i < N - 1; i++) {
        const topCard = cardPositions[i];
        const botCard = cardPositions[i + 1];
        const isDark = document.documentElement.classList.contains('dark');
        const colorTop = isDark ? topCard.project.colorDark : topCard.project.color;
        const colorBot = isDark ? botCard.project.colorDark : botCard.project.color;

        drawElasticConnector(topCard, botCard, colorTop, colorBot);
      }
    }

    // Sort cards by depth for Ring Mode rendering order
    const renderOrder = [...cardPositions].sort((a, b) => {
      if (morphProgress < 0.5) {
        return a.depth - b.depth;
      } else {
        // In vertical stream, center card renders on top
        return (a.isCurrentActive ? 1 : 0) - (b.isCurrentActive ? 1 : 0);
      }
    });

    // Render Cards
    renderOrder.forEach(cp => {
      renderCard(
        cp.project,
        cp.x,
        cp.y,
        cp.w,
        cp.h,
        cp.scale,
        cp.opacity,
        cp.isCurrentActive
      );
    });

    animId = requestAnimationFrame(render);
  }

  // Intersection Observer
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (!isRunning) {
          isRunning = true;
          animId = requestAnimationFrame(render);
        }
      } else {
        isRunning = false;
        if (animId) cancelAnimationFrame(animId);
      }
    });
  }, { threshold: 0.1 });

  observer.observe(container);

  // Initialize
  setActiveIndex(0, true);
  isRunning = true;
  animId = requestAnimationFrame(render);
}
