// Interactive Hero Terminal Simulator for Deepak Sharma's Portfolio

export function initTerminal() {
  const container = document.getElementById('terminal-output');
  const input = document.getElementById('terminal-input');
  if (!container || !input) return;

  const commands = {
    help: () => `Available commands:
  <span class="text-amber-400">stack</span>       - View core engineering stack
  <span class="text-amber-400">projects</span>    - List flagship systems
  <span class="text-amber-400">gstack</span>      - Run Garry Tan's virtual engineering team review
  <span class="text-amber-400">mem</span>         - Query claude-mem persistent developer memory stream
  <span class="text-amber-400">caveman</span>     - Display Caveman token-compression metrics
  <span class="text-amber-400">cops</span>        - Run Career-Ops ATS & skill-provenance audit
  <span class="text-amber-400">about</span>       - Print engineering background
  <span class="text-amber-400">skills</span>      - Show 9 technical domains
  <span class="text-amber-400">contact</span>     - View direct contact channels
  <span class="text-amber-400">status</span>      - Show recruiting status
  <span class="text-amber-400">clear</span>       - Clear the terminal screen`,

    gstack: () => `<div class="space-y-1.5 my-1">
  <div class="text-[#2F5BFF] font-bold tracking-wide">[GSTACK // VIRTUAL ENGINEERING TEAM REVIEW]</div>
  <div class="text-[#55585F] dark:text-[#9EA5B5]">Autonomous multi-agent review pipeline across 6 specialized personas:</div>
  <div class="pl-2 space-y-1 text-[11px]">
    <div><span class="text-[#E8244C] font-semibold">├─ [CEO Review]</span>       Thesis: End-to-end silicon-to-cloud intelligence & Wearable AI. <span class="text-emerald-500 font-bold">APPROVED</span></div>
    <div><span class="text-[#2F8DF5] font-semibold">├─ [Eng Manager]</span>      Stack: ESP32-S3 FreeRTOS + Next.js App Router + MCP. <span class="text-emerald-500 font-bold">LOCKED</span></div>
    <div><span class="text-[#8B5CF6] font-semibold">├─ [Design Lead]</span>      UI/UX: 60 FPS Canvas, liquid elastic morphing, zero AI slop. <span class="text-emerald-500 font-bold">PASSED</span></div>
    <div><span class="text-[#10B981] font-semibold">├─ [QA Lead]</span>          Testing: Playwright headless browser E2E test suite. <span class="text-emerald-500 font-bold">100% PASS</span></div>
    <div><span class="text-[#F59E0B] font-semibold">├─ [Security Lead]</span>    Contracts: Strict Pydantic parameter validation & RBAC. <span class="text-emerald-500 font-bold">HARDENED</span></div>
    <div><span class="text-emerald-400 font-semibold">└─ [Release Eng]</span>     Deployment: Production build verified. <span class="text-emerald-400 font-bold">SHIP-READY</span></div>
  </div>
</div>`,

    mem: () => `<div class="space-y-1.5 my-1">
  <div class="text-[#2F5BFF] font-bold tracking-wide">[CLAUDE-MEM // PERSISTENT DEVELOPER MEMORY STREAM]</div>
  <div class="text-[#55585F] dark:text-[#9EA5B5]">Chronological state-space distillation & architectural decision record:</div>
  <div class="pl-2 space-y-0.5 text-[11px]">
    <div><span class="text-sky-400 font-mono">├─ [2026-H2] M04:</span> ESP32-S3 AI Smart Glasses (7th Sem Final Year Project · 29-6-2026 to 30-11-2026).</div>
    <div><span class="text-sky-400 font-mono">├─ [2025]    M03:</span> Technical Ghostwriting &amp; AI Systems Authority at RapidXAI.</div>
    <div><span class="text-sky-400 font-mono">├─ [2024-Q3] M02:</span> Custom Model Context Protocol (MCP) server &amp; n8n webhook automation live.</div>
    <div><span class="text-sky-400 font-mono">├─ [2024-Q2] M01:</span> Industrial IoT telemetry pipeline with 5-point rolling median edge filter.</div>
    <div><span class="text-sky-400 font-mono">└─ [2023-Q3] M00:</span> B.Tech Industrial IoT Engineering curriculum initiated @ PCE Nagpur.</div>
  </div>
</div>`,

    caveman: () => `<div class="space-y-1.5 my-1">
  <div class="text-[#2F5BFF] font-bold tracking-wide">[CAVEMAN // ULTRA-DENSE CONTEXT COMPRESSION]</div>
  <div class="text-[#55585F] dark:text-[#9EA5B5]">Token-compressed system prompt architecture for low-latency agent reasoning:</div>
  <div class="pl-2 space-y-0.5 text-[11px]">
    <div><span class="text-amber-400">├─ Context Reduction:</span>  <span class="text-emerald-400 font-semibold">44.8% token efficiency gain</span></div>
    <div><span class="text-amber-400">├─ Inference Latency:</span>  <span class="text-emerald-400 font-semibold">-192ms turnaround delta per turn</span></div>
    <div><span class="text-amber-400">├─ Semantic Fidelity:</span>   <span class="text-emerald-400 font-semibold">100.0% accuracy</span> (Zero loss on schema specs)</div>
    <div><span class="text-amber-400">└─ Engineering Mode:</span>    <span class="text-slate-200">First-principles concise reasoning active</span></div>
  </div>
</div>`,

    cops: () => `<div class="space-y-1.5 my-1">
  <div class="text-[#2F5BFF] font-bold tracking-wide">[CAREER-OPS // ATS & SKILL PROVENANCE AUDIT]</div>
  <div class="text-[#55585F] dark:text-[#9EA5B5]">Automated career verification, schema compliance & readiness scoring:</div>
  <div class="pl-2 space-y-0.5 text-[11px]">
    <div><span class="text-emerald-400">├─ Primary Profiles:</span>   Industrial IoT Engineer · Full-Stack Developer · Applied AI</div>
    <div><span class="text-emerald-400">├─ Academic Provenance:</span> B.Tech in IIoT, Priyadarshini College of Engg, Nagpur (2027)</div>
    <div><span class="text-emerald-400">├─ Skill Verification:</span> 6/6 Case Studies with verifiable ASCII architectures & code</div>
    <div><span class="text-emerald-400">├─ ATS Compatibility:</span>  <span class="text-emerald-400 font-bold">98.8 / 100</span> (Clean semantic tokens & schema match)</div>
    <div><span class="text-emerald-400">└─ Evaluation Status:</span>   <span class="text-[#2F5BFF] font-bold">RECOMMENDED CANDIDATE // INTERVIEW READY</span></div>
  </div>
</div>`,

    stack: () => `[INDUSTRIAL IOT]  C++, ESP32-S3, FreeRTOS, MQTT (QoS 1), I2C/SPI/UART
[FULL-STACK]      React, Next.js (App Router), TypeScript, Node.js, FastAPI
[APPLIED AI]      Model Context Protocol (MCP), RAG, YOLO, Scikit-learn, n8n`,

    projects: () => `1. <span class="text-sky-400 font-semibold">ESP32-S3 AI Smart Glasses Prototype</span> (7th Sem Final Year Project · 29-6-2026 to 30-11-2026)
2. <span class="text-sky-400 font-semibold">Agentic AI & Custom MCP Server</span> (JSON-RPC 2.0 toolchain & n8n webhooks)
3. <span class="text-sky-400 font-semibold">Industrial IoT Telemetry Platform</span> (Resilient edge filtering & WebSockets)
4. <span class="text-sky-400 font-semibold">Production Full-Stack SaaS MVP</span> (Next.js App Router & RBAC)
5. <span class="text-sky-400 font-semibold">ML Multivariate Anomaly Detection</span> (Scikit-learn Isolation Forests)
6. <span class="text-sky-400 font-semibold">Technical Ghostwriting at RapidXAI (2025)</span> (LLM & Agentic systems editorial delivery)
Type <span class="text-sky-400">#/projects</span> in browser or use navigation to view full case studies.`,

    about: () => `Deepak Sharma — Emerging Software & AI Engineer with an Industrial IoT Foundation.
Pursuing B.Tech at Priyadarshini College of Engineering, Nagpur (2027).
Engineering philosophy: First-principles systems design, hardware memory efficiency, and deterministic resilience.`,

    skills: () => `Domains:
- Languages: Python, C++, TypeScript, JavaScript, SQL, C
- Web: React, Next.js, Tailwind CSS, Node.js, FastAPI, REST, WebSockets
- Embedded: ESP32-S3, ESP8266, FreeRTOS, MQTT, I2C/SPI
- AI & Automation: Model Context Protocol (MCP), RAG, Scikit-learn, YOLO, n8n`,

    contact: () => `Email: ds269202@gmail.com
Location: Nagpur, Maharashtra, India (Open to Remote & Relocation)
Availability: Internships & Collaborative Engineering Projects`,

    status: () => `<span class="text-emerald-400">● AVAILABLE</span> - Actively interviewing for Software Engineering & AI Internships.`,

    clear: () => {
      container.innerHTML = '';
      return '';
    }
  };

  // Aliases for modern agentic repos
  commands['claude-mem'] = commands.mem;
  commands['career-ops'] = commands.cops;

  function executeCommand(rawCmd) {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    // Echo input
    const commandLine = document.createElement('div');
    commandLine.className = 'flex items-center gap-2 text-slate-400 mt-2';
    commandLine.innerHTML = `<span class="text-emerald-400 font-bold">$</span> <span class="text-slate-200">${rawCmd}</span>`;
    container.appendChild(commandLine);

    // Run command
    const outputLine = document.createElement('div');
    outputLine.className = 'text-slate-300 text-xs font-mono leading-relaxed pl-4 py-1';

    if (commands[cmd]) {
      const result = commands[cmd]();
      if (result) {
        outputLine.innerHTML = result;
        container.appendChild(outputLine);
      }
    } else if (cmd === 'deepak --stack' || cmd === 'deepak -s') {
      outputLine.innerHTML = commands.stack();
      container.appendChild(outputLine);
    } else if (cmd === 'deepak --gstack') {
      outputLine.innerHTML = commands.gstack();
      container.appendChild(outputLine);
    } else if (cmd === 'deepak --mem' || cmd === 'deepak --claude-mem') {
      outputLine.innerHTML = commands.mem();
      container.appendChild(outputLine);
    } else if (cmd === 'deepak --caveman') {
      outputLine.innerHTML = commands.caveman();
      container.appendChild(outputLine);
    } else if (cmd === 'deepak --cops' || cmd === 'deepak --career-ops') {
      outputLine.innerHTML = commands.cops();
      container.appendChild(outputLine);
    } else if (cmd.startsWith('deepak')) {
      outputLine.innerHTML = commands.help();
      container.appendChild(outputLine);
    } else {
      outputLine.innerHTML = `<span class="text-red-400">command not found:</span> ${rawCmd}. Type <span class="text-amber-400">help</span> for available commands.`;
      container.appendChild(outputLine);
    }

    // Scroll to bottom
    const parent = container.parentElement;
    if (parent) {
      parent.scrollTop = parent.scrollHeight;
    }
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const val = input.value;
      input.value = '';
      executeCommand(val);
    }
  });

  // Quick button trigger support
  window.runTerminalCommand = (cmdText) => {
    input.value = '';
    executeCommand(cmdText);
  };
}
