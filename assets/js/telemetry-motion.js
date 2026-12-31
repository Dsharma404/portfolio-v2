/**
 * Deepak Sharma Portfolio - Silicon-to-Cloud Telemetry Motion Graphics
 * Interactive physical-computing & agentic AI dataflow visualization.
 * Built with vanilla Canvas 2D + RequestAnimationFrame (60 FPS, zero dependencies).
 * Adheres strictly to ui-ux-pro-max and DESIGN_SYSTEM.md specifications.
 */

export function initTelemetryMotion() {
  const canvas = document.getElementById('telemetry-canvas');
  const widget = document.getElementById('telemetry-widget');
  const hudClk = document.getElementById('telemetry-hud-clk');
  const hudLat = document.getElementById('telemetry-hud-lat');
  const liveRate = document.getElementById('telemetry-live-rate');
  const btnPulse = document.getElementById('btn-pulse-sensor');
  const btnInvoke = document.getElementById('btn-invoke-mcp');
  const btnStream = document.getElementById('btn-stream-frame');

  if (!canvas || !widget) return;

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = window.devicePixelRatio || 1;
  let animId = null;
  let isRunning = false;
  let totalPackets = 1420;
  let waveTime = 0;
  let waveSpike = 0;
  let mcpPulse = 0;
  let shockwaves = [];
  let packets = [];
  let orbitAngle = 0;

  // Reduced motion check
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Resize handler with High-DPI support
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    if (width === 0 || height === 0) return;

    dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resize);
  resize();

  // Color tokens helper based on active theme
  function getThemeColors() {
    const isDark = document.documentElement.classList.contains('dark');
    return isDark ? {
      bg: '#151821',
      nodeBg: '#10131B',
      nodeBorder: '#232838',
      textMain: '#F3F5F9',
      textMuted: '#9EA5B5',
      textDim: '#656C7D',
      busLine: '#232838',
      busLineActive: '#2F374D',
      cobalt: '#4573FF',
      rose: '#FF3864',
      sky: '#38BDF8',
      amber: '#F59E0B',
      wave: '#4573FF',
      waveFill: 'rgba(69, 115, 255, 0.08)',
      glow: 'rgba(69, 115, 255, 0.4)'
    } : {
      bg: '#F4F5F7',
      nodeBg: '#FFFFFF',
      nodeBorder: '#E3E5EA',
      textMain: '#111214',
      textMuted: '#55585F',
      textDim: '#9A9DA5',
      busLine: '#E3E5EA',
      busLineActive: '#CBD5E1',
      cobalt: '#2F5BFF',
      rose: '#E8244C',
      sky: '#2F8DF5',
      amber: '#D97706',
      wave: '#2F5BFF',
      waveFill: 'rgba(47, 91, 255, 0.06)',
      glow: 'rgba(47, 91, 255, 0.25)'
    };
  }

  // Node Positions
  function getNodes() {
    return {
      esp: {
        x: width * 0.22,
        y: height * 0.72,
        w: 96,
        h: 74,
        label: "ESP32-S3"
      },
      mcp: {
        x: width * 0.76,
        y: height * 0.30,
        r: 34,
        label: "MCP ENGINE"
      }
    };
  }

  // Bus Bézier Curve Points
  function getBusPoints(nodes) {
    const startX = nodes.esp.x + nodes.esp.w / 2;
    const startY = nodes.esp.y;
    const endX = nodes.mcp.x - nodes.mcp.r;
    const endY = nodes.mcp.y + 8;
    const cp1x = startX + (endX - startX) * 0.45;
    const cp1y = startY - 40;
    const cp2x = startX + (endX - startX) * 0.55;
    const cp2y = endY + 40;
    return { startX, startY, endX, endY, cp1x, cp1y, cp2x, cp2y };
  }

  // Cubic Bézier calculation
  function getBezierPoint(p, t) {
    const mt = 1 - t;
    const mt2 = mt * mt;
    const mt3 = mt2 * mt;
    const t2 = t * t;
    const t3 = t2 * t;

    const x = mt3 * p.startX + 3 * mt2 * t * p.cp1x + 3 * mt * t2 * p.cp2x + t3 * p.endX;
    const y = mt3 * p.startY + 3 * mt2 * t * p.cp1y + 3 * mt * t2 * p.cp2y + t3 * p.endY;
    return { x, y };
  }

  // Spawn packets
  function addPacket(type = 'normal', burstCount = 1) {
    for (let i = 0; i < burstCount; i++) {
      packets.push({
        t: Math.max(0, -i * 0.05),
        speed: 0.007 + Math.random() * 0.005,
        type: type,
        size: type === 'dma' ? 3.5 : (type === 'sensor' ? 4 : 3),
        jitter: (Math.random() - 0.5) * 8
      });
    }
  }

  // Trigger: Sensor Spike
  function triggerSensorPulse() {
    waveSpike = 1.0;
    addPacket('sensor', 6);
    totalPackets += 12;
    if (hudLat) hudLat.innerText = '9ms';
    if (liveRate) liveRate.innerText = '24.2 KB/s';
    shockwaves.push({ x: width * 0.22 + 48, y: height * 0.72 + 37, r: 10, maxR: 70, opacity: 0.8, color: 'rose' });
  }

  // Trigger: MCP Tool Call
  function triggerToolCall() {
    mcpPulse = 1.0;
    addPacket('tool', 8);
    totalPackets += 18;
    if (hudLat) hudLat.innerText = '12ms';
    if (liveRate) liveRate.innerText = '36.8 KB/s';
    shockwaves.push({ x: width * 0.76, y: height * 0.30, r: 15, maxR: 90, opacity: 0.9, color: 'sky' });
  }

  // Trigger: DMA Camera Stream
  function triggerDmaStream() {
    addPacket('dma', 16);
    totalPackets += 32;
    if (hudLat) hudLat.innerText = '6ms';
    if (liveRate) liveRate.innerText = '128.0 KB/s';
    shockwaves.push({ x: width * 0.22 + 48, y: height * 0.72 + 37, r: 10, maxR: 60, opacity: 0.7, color: 'cobalt' });
  }

  // Click handler on canvas
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    shockwaves.push({ x: cx, y: cy, r: 5, maxR: 75, opacity: 0.85, color: 'cobalt' });
    addPacket('sensor', 3);
  });

  // Buttons listeners
  if (btnPulse) btnPulse.addEventListener('click', triggerSensorPulse);
  if (btnInvoke) btnInvoke.addEventListener('click', triggerToolCall);
  if (btnStream) btnStream.addEventListener('click', triggerDmaStream);

  // 3D Tilt Interaction on Widget
  widget.addEventListener('mousemove', (e) => {
    if (prefersReducedMotion) return;
    const rect = widget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xc = rect.width / 2;
    const yc = rect.height / 2;
    const dx = (x - xc) / xc;
    const dy = (y - yc) / yc;

    widget.style.transform = `perspective(900px) rotateX(${-dy * 4}deg) rotateY(${dx * 4}deg) translateY(-2px)`;
  });

  widget.addEventListener('mouseleave', () => {
    widget.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  });

  // Autonomous background traffic injection
  let lastAutoPacket = 0;

  // Main Render Loop
  function render(timestamp) {
    if (!isRunning) return;

    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const nodes = getNodes();
    const bus = getBusPoints(nodes);

    // Auto-packet emitter (1 packet every ~450ms)
    if (timestamp - lastAutoPacket > 450) {
      addPacket('normal', 1);
      lastAutoPacket = timestamp;
      totalPackets += 1;
      if (Math.random() < 0.2 && liveRate) {
        liveRate.innerText = `${(8 + Math.random() * 4).toFixed(1)} KB/s`;
      }
    }

    // 1. Draw Grid Background Matrix
    ctx.save();
    ctx.strokeStyle = colors.busLine;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    const gridSize = 28;
    for (let x = gridSize; x < width; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = gridSize; y < height; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.globalAlpha = 0.45;
    ctx.stroke();
    ctx.restore();

    // 2. Draw Multi-Lane Circuit Bus Pathway
    const lanes = [-5, 0, 5];
    lanes.forEach((offset, idx) => {
      ctx.save();
      ctx.strokeStyle = idx === 1 ? colors.busLineActive : colors.busLine;
      ctx.lineWidth = idx === 1 ? 2.5 : 1.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bus.startX, bus.startY + offset);
      ctx.bezierCurveTo(
        bus.cp1x, bus.cp1y + offset,
        bus.cp2x, bus.cp2y + offset,
        bus.endX, bus.endY + offset
      );
      ctx.stroke();
      ctx.restore();
    });

    // Bus Via Pins / Terminal Dots
    [bus.startX, (bus.startX + bus.endX) / 2, bus.endX].forEach((vx, i) => {
      ctx.beginPath();
      ctx.arc(vx, bus.startY + (i === 1 ? -16 : 0), 3, 0, Math.PI * 2);
      ctx.fillStyle = colors.cobalt;
      ctx.fill();
    });

    // 3. Draw Packets Moving Along Bus
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      p.t += p.speed;

      if (p.t >= 0 && p.t <= 1) {
        const pt = getBezierPoint(bus, p.t);
        const yOffset = p.jitter * (1 - p.t);

        ctx.save();
        ctx.beginPath();
        ctx.arc(pt.x, pt.y + yOffset, p.size, 0, Math.PI * 2);

        let pColor = colors.cobalt;
        if (p.type === 'sensor') pColor = colors.rose;
        else if (p.type === 'tool') pColor = colors.sky;
        else if (p.type === 'dma') pColor = colors.amber;

        ctx.fillStyle = pColor;
        ctx.shadowColor = pColor;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.restore();
      }

      if (p.t > 1) {
        packets.splice(i, 1);
        mcpPulse = Math.min(1.0, mcpPulse + 0.15);
      }
    }

    // 4. Draw Oscilloscope Telemetry Waveform (Bottom-Right of ESP32)
    const waveW = width * 0.32;
    const waveH = 24;
    const waveX = nodes.esp.x + nodes.esp.w + 14;
    const waveY = nodes.esp.y + 36;

    if (waveX + waveW < width - 10) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(waveX, waveY - waveH / 2, waveW, waveH);
      ctx.fillStyle = colors.waveFill;
      ctx.fill();
      ctx.strokeStyle = colors.nodeBorder;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Sine Wave
      ctx.beginPath();
      const waveFreq = 0.08;
      const baseAmp = 7 + waveSpike * 10;
      waveTime += 0.06;

      for (let wx = 0; wx < waveW; wx += 2) {
        const noise = Math.sin(wx * 0.15 + waveTime * 2) * 1.5;
        const wy = Math.sin((wx * waveFreq) - waveTime) * baseAmp + noise;
        if (wx === 0) ctx.moveTo(waveX + wx, waveY + wy);
        else ctx.lineTo(waveX + wx, waveY + wy);
      }
      ctx.strokeStyle = waveSpike > 0.2 ? colors.rose : colors.wave;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Oscilloscope Label
      ctx.font = "9px 'Fira Code', monospace";
      ctx.fillStyle = colors.textDim;
      ctx.fillText("ADC1_CH0 [ANALOG]", waveX + 6, waveY - 14);
      ctx.restore();
    }

    if (waveSpike > 0) waveSpike *= 0.94;

    // 5. Draw ESP32-S3 Physical Silicon Node
    const esp = nodes.esp;
    ctx.save();

    // Metal IC Pins
    ctx.fillStyle = colors.textDim;
    const pinCount = 6;
    for (let p = 0; p < pinCount; p++) {
      const px = esp.x + 12 + (p * (esp.w - 24) / (pinCount - 1));
      ctx.fillRect(px - 2, esp.y - 6, 4, 6);
      ctx.fillRect(px - 2, esp.y + esp.h, 4, 6);
    }

    // Chip Body
    ctx.fillStyle = colors.nodeBg;
    ctx.strokeStyle = colors.nodeBorder;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = colors.glow;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.roundRect(esp.x, esp.y, esp.w, esp.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Dual-Core Visualizers inside Chip
    const coreW = 34;
    const coreH = 20;

    // Core 0 (Radio / TLS)
    ctx.fillStyle = colors.bg;
    ctx.beginPath();
    ctx.roundRect(esp.x + 8, esp.y + 10, coreW, coreH, 4);
    ctx.fill();
    ctx.strokeStyle = colors.cobalt;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = "7.5px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle = colors.cobalt;
    ctx.fillText("CORE 0", esp.x + 11, esp.y + 22);

    // Core 1 (Sensors / DMA)
    ctx.fillStyle = colors.bg;
    ctx.beginPath();
    ctx.roundRect(esp.x + esp.w - coreW - 8, esp.y + 10, coreW, coreH, 4);
    ctx.fill();
    ctx.strokeStyle = colors.rose;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = colors.rose;
    ctx.fillText("CORE 1", esp.x + esp.w - coreW - 5, esp.y + 22);

    // Chip Main Title
    ctx.font = "10px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle = colors.textMain;
    ctx.textAlign = 'center';
    ctx.fillText("ESP32-S3 Xtensa", esp.x + esp.w / 2, esp.y + 46);

    ctx.font = "8px 'Fira Code', monospace";
    ctx.fillStyle = colors.textDim;
    ctx.fillText("8MB OCTAL PSRAM", esp.x + esp.w / 2, esp.y + 60);
    ctx.textAlign = 'left';
    ctx.restore();

    // 6. Draw MCP Agentic Runtime Node & Orbiting Tools
    const mcp = nodes.mcp;
    ctx.save();

    // Orbit Ring
    const orbitR = mcp.r + 38;
    orbitAngle += 0.012;

    ctx.strokeStyle = colors.busLine;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.arc(mcp.x, mcp.y, orbitR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Orbiting Satellite Tools (4 Satellites)
    const tools = [
      { name: "VISION", icon: "📷", color: colors.rose },
      { name: "MQTT", icon: "⚡", color: colors.amber },
      { name: "MCP", icon: "🛠️", color: colors.sky },
      { name: "LLM", icon: "☁️", color: colors.cobalt }
    ];

    tools.forEach((tool, idx) => {
      const angle = orbitAngle + (idx * Math.PI * 2 / tools.length);
      const tx = mcp.x + Math.cos(angle) * orbitR;
      const ty = mcp.y + Math.sin(angle) * orbitR;

      // Connecting line to center hub
      ctx.beginPath();
      ctx.moveTo(mcp.x, mcp.y);
      ctx.lineTo(tx, ty);
      ctx.strokeStyle = mcpPulse > 0.3 ? tool.color : colors.busLine;
      ctx.lineWidth = mcpPulse > 0.3 ? 1.4 : 0.7;
      ctx.stroke();

      // Satellite Badge
      ctx.beginPath();
      ctx.arc(tx, ty, 11, 0, Math.PI * 2);
      ctx.fillStyle = colors.nodeBg;
      ctx.fill();
      ctx.strokeStyle = tool.color;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.font = "9px sans-serif";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tool.icon, tx, ty);

      ctx.font = "8px 'Fira Code', monospace";
      ctx.fillStyle = colors.textDim;
      ctx.fillText(tool.name, tx, ty + 16);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    });

    // Central MCP Neural Hub
    ctx.beginPath();
    ctx.arc(mcp.x, mcp.y, mcp.r, 0, Math.PI * 2);
    ctx.fillStyle = colors.nodeBg;
    ctx.fill();
    ctx.strokeStyle = mcpPulse > 0.2 ? colors.sky : colors.cobalt;
    ctx.lineWidth = 2;
    ctx.shadowColor = colors.cobalt;
    ctx.shadowBlur = mcpPulse > 0 ? 18 : 6;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Concentric Pulse Wave inside Hub
    ctx.beginPath();
    ctx.arc(mcp.x, mcp.y, mcp.r * (0.45 + (mcpPulse * 0.45)), 0, Math.PI * 2);
    ctx.strokeStyle = colors.sky;
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = Math.max(0.2, 1 - mcpPulse);
    ctx.stroke();
    ctx.globalAlpha = 1.0;

    ctx.font = "9px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle = colors.textMain;
    ctx.textAlign = 'center';
    ctx.fillText("MCP", mcp.x, mcp.y - 4);
    ctx.font = "7.5px 'Fira Code', monospace";
    ctx.fillStyle = colors.cobalt;
    ctx.fillText("AGENT", mcp.x, mcp.y + 8);
    ctx.textAlign = 'left';

    if (mcpPulse > 0) mcpPulse *= 0.92;
    ctx.restore();

    // 7. Draw Shockwaves
    for (let s = shockwaves.length - 1; s >= 0; s--) {
      const sw = shockwaves[s];
      sw.r += 2.2;
      sw.opacity *= 0.94;

      if (sw.opacity < 0.04 || sw.r >= sw.maxR) {
        shockwaves.splice(s, 1);
        continue;
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.strokeStyle = sw.color === 'rose' ? colors.rose : (sw.color === 'sky' ? colors.sky : colors.cobalt);
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = sw.opacity;
      ctx.stroke();
      ctx.restore();
    }

    // 8. Update HUD Clocks & Telemetry
    if (hudClk && Math.random() < 0.08) {
      hudClk.innerText = (240 + (Math.random() < 0.1 ? (Math.random() * 2 - 1).toFixed(1) : 0)) + ' MHz';
    }

    animId = requestAnimationFrame(render);
  }

  // Intersection Observer: Only run when visible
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

  observer.observe(canvas);

  // Visibility Change handler (pause on tab switch)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      isRunning = false;
      if (animId) cancelAnimationFrame(animId);
    } else {
      if (!isRunning) {
        isRunning = true;
        animId = requestAnimationFrame(render);
      }
    }
  });

  // Initial draw
  isRunning = true;
  animId = requestAnimationFrame(render);
}
