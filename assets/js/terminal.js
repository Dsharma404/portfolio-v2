// Interactive Hero Terminal Simulator for Deepak Sharma's Portfolio

export function initTerminal() {
  const container = document.getElementById('terminal-output');
  const input = document.getElementById('terminal-input');
  if (!container || !input) return;

  const commands = {
    help: () => `Available commands:
  <span class="text-[#065CB8] font-semibold">stack</span>       - View core engineering stack
  <span class="text-[#065CB8] font-semibold">projects</span>    - List flagship systems
  <span class="text-[#065CB8] font-semibold">gstack</span>      - Run Garry Tan's virtual engineering team review
  <span class="text-[#065CB8] font-semibold">mem</span>         - Query claude-mem persistent developer memory stream
  <span class="text-[#065CB8] font-semibold">caveman</span>     - Display Caveman token-compression metrics
  <span class="text-[#065CB8] font-semibold">cops</span>        - Run Career-Ops ATS &amp; skill-provenance audit
  <span class="text-[#065CB8] font-semibold">about</span>       - Print engineering background
  <span class="text-[#065CB8] font-semibold">skills</span>      - Show 9 technical domains
  <span class="text-[#065CB8] font-semibold">contact</span>     - View direct contact channels
  <span class="text-[#065CB8] font-semibold">status</span>      - Show recruiting status
  <span class="text-[#065CB8] font-semibold">clear</span>       - Clear the terminal screen`,

    gstack: () => `<div class="space-y-1.5 my-1">
  <div class="text-[#065CB8] font-bold tracking-wide">[GSTACK // VIRTUAL ENGINEERING TEAM REVIEW]</div>
  <div class="text-[#595959]">Autonomous multi-agent review pipeline across 6 specialized personas:</div>
  <div class="pl-2 space-y-1 text-[11px]">
    <div><span class="text-[#111111] font-semibold">├─ [CEO Review]</span>       Thesis: End-to-end silicon-to-cloud intelligence &amp; Wearable AI. <span class="text-[#065CB8] font-bold">APPROVED</span></div>
    <div><span class="text-[#111111] font-semibold">├─ [Eng Manager]</span>      Stack: ESP32-S3 FreeRTOS + Next.js App Router + MCP. <span class="text-[#065CB8] font-bold">LOCKED</span></div>
    <div><span class="text-[#111111] font-semibold">├─ [Design Lead]</span>      UI/UX: Responsive editorial layout, zero clutter. <span class="text-[#065CB8] font-bold">PASSED</span></div>
    <div><span class="text-[#111111] font-semibold">├─ [QA Lead]</span>          Testing: Playwright headless browser E2E test suite. <span class="text-[#065CB8] font-bold">100% PASS</span></div>
    <div><span class="text-[#111111] font-semibold">├─ [Security Lead]</span>    Contracts: Strict Pydantic parameter validation &amp; RBAC. <span class="text-[#065CB8] font-bold">HARDENED</span></div>
    <div><span class="text-[#065CB8] font-semibold">└─ [Release Eng]</span>     Deployment: Production build verified. <span class="text-[#065CB8] font-bold">SHIP-READY</span></div>
  </div>
</div>`,

    mem: () => `<div class="space-y-1.5 my-1">
  <div class="text-[#065CB8] font-bold tracking-wide">[CLAUDE-MEM // PERSISTENT DEVELOPER MEMORY STREAM]</div>
  <div class="text-[#595959]">Chronological state-space distillation &amp; architectural decision record:</div>
  <div class="pl-2 space-y-0.5 text-[11px]">
    <div><span class="text-[#065CB8] font-mono">├─ [2026-H2] M04:</span> ESP32-S3 AI Smart Glasses (7th Sem Final Year Project · 29-6-2026 to 30-11-2026).</div>
    <div><span class="text-[#065CB8] font-mono">├─ [2025]    M03:</span> Technical Ghostwriting &amp; AI Systems Authority at RapidXAI.</div>
    <div><span class="text-[#065CB8] font-mono">├─ [2024-Q3] M02:</span> Custom Model Context Protocol (MCP) server &amp; n8n webhook automation live.</div>
    <div><span class="text-[#065CB8] font-mono">├─ [2024-Q2] M01:</span> Industrial IoT telemetry pipeline with 5-point rolling median edge filter.</div>
    <div><span class="text-[#065CB8] font-mono">└─ [2023-Q3] M00:</span> B.Tech Industrial IoT Engineering curriculum initiated @ PCE Nagpur.</div>
  </div>
</div>`,

    caveman: () => `<div class="space-y-1.5 my-1">
  <div class="text-[#065CB8] font-bold tracking-wide">[CAVEMAN // ULTRA-DENSE CONTEXT COMPRESSION]</div>
  <div class="text-[#595959]">Token-compressed system prompt architecture for low-latency agent reasoning:</div>
  <div class="pl-2 space-y-0.5 text-[11px]">
    <div><span class="text-[#111111] font-semibold">├─ Context Reduction:</span>  <span class="text-[#065CB8] font-semibold">44.8% token efficiency gain</span></div>
    <div><span class="text-[#111111] font-semibold">├─ Inference Latency:</span>  <span class="text-[#065CB8] font-semibold">-192ms turnaround delta per turn</span></div>
    <div><span class="text-[#111111] font-semibold">├─ Semantic Fidelity:</span>   <span class="text-[#065CB8] font-semibold">100.0% accuracy</span> (Zero loss on schema specs)</div>
    <div><span class="text-[#111111] font-semibold">└─ Engineering Mode:</span>    <span class="text-[#111111]">First-principles concise reasoning active</span></div>
  </div>
</div>`,

    cops: () => `<div class="space-y-1.5 my-1">
  <div class="text-[#065CB8] font-bold tracking-wide">[CAREER-OPS // ATS &amp; SKILL PROVENANCE AUDIT]</div>
  <div class="text-[#595959]">Automated career verification, schema compliance &amp; readiness scoring:</div>
  <div class="pl-2 space-y-0.5 text-[11px]">
    <div><span class="text-[#065CB8]">├─ Primary Profiles:</span>   Industrial IoT Engineer · Full-Stack Developer · Applied AI</div>
    <div><span class="text-[#065CB8]">├─ Academic Provenance:</span> B.Tech in IIoT, Priyadarshini College of Engg, Nagpur (2027)</div>
    <div><span class="text-[#065CB8]">├─ Skill Verification:</span> 6/6 Case Studies with verifiable ASCII architectures &amp; code</div>
    <div><span class="text-[#065CB8]">├─ ATS Compatibility:</span>  <span class="text-[#065CB8] font-bold">98.8 / 100</span> (Clean semantic tokens &amp; schema match)</div>
    <div><span class="text-[#065CB8]">└─ Evaluation Status:</span>   <span class="text-[#111111] font-bold">RECOMMENDED CANDIDATE // INTERVIEW READY</span></div>
  </div>
</div>`,

    stack: () => `[INDUSTRIAL IOT]  C++, ESP32-S3, FreeRTOS, MQTT (QoS 1), I2C/SPI/UART
[FULL-STACK]      React, Next.js (App Router), TypeScript, Node.js, FastAPI
[APPLIED AI]      Model Context Protocol (MCP), RAG, YOLO, Scikit-learn, n8n`,

    projects: () => `1. <span class="text-[#065CB8] font-semibold">ESP32-S3 AI Smart Glasses Prototype</span> (7th Sem Final Year Project · 29-6-2026 to 30-11-2026)
2. <span class="text-[#065CB8] font-semibold">Agentic AI &amp; Custom MCP Server</span> (JSON-RPC 2.0 toolchain &amp; n8n webhooks)
3. <span class="text-[#065CB8] font-semibold">Industrial IoT Telemetry Platform</span> (Resilient edge filtering &amp; WebSockets)
4. <span class="text-[#065CB8] font-semibold">Production Full-Stack SaaS MVP</span> (Next.js App Router &amp; RBAC)
5. <span class="text-[#065CB8] font-semibold">ML Multivariate Anomaly Detection</span> (Scikit-learn Isolation Forests)
6. <span class="text-[#065CB8] font-semibold">Technical Ghostwriting at RapidXAI (2025)</span> (LLM &amp; Agentic systems editorial delivery)
Type <span class="text-[#065CB8] font-semibold">#/projects</span> in browser or use navigation to view full case studies.`,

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

    status: () => `<span class="text-[#065CB8] font-semibold">● AVAILABLE</span> - Actively interviewing for Software Engineering &amp; AI Internships.`,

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

    // Echo input safely via textContent (zero HTML injection)
    const commandLine = document.createElement('div');
    commandLine.className = 'flex items-center gap-2 text-[#595959] mt-2';
    const promptSpan = document.createElement('span');
    promptSpan.className = 'text-[#065CB8] font-bold';
    promptSpan.textContent = '$';
    const cmdSpan = document.createElement('span');
    cmdSpan.className = 'text-[#111111]';
    cmdSpan.textContent = rawCmd;
    commandLine.append(promptSpan, cmdSpan);
    container.appendChild(commandLine);

    // Run command
    const outputLine = document.createElement('div');
    outputLine.className = 'text-[#111111] text-xs font-mono leading-relaxed pl-4 py-1';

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
      const errSpan = document.createElement('span');
      errSpan.className = 'text-[#B91C1C] font-semibold';
      errSpan.textContent = 'command not found: ';
      const badSpan = document.createElement('span');
      badSpan.textContent = `${rawCmd}. Type `;
      const helpHint = document.createElement('span');
      helpHint.className = 'text-[#065CB8] font-semibold';
      helpHint.textContent = 'help';
      const tailSpan = document.createElement('span');
      tailSpan.textContent = ' for available commands.';
      outputLine.append(errSpan, badSpan, helpHint, tailSpan);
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

  // Expose executor for lazy loader + quick command buttons
  window.__execTerminalCommand = (cmdText) => {
    input.value = '';
    executeCommand(cmdText);
  };
  window.runTerminalCommand = window.__execTerminalCommand;
}
