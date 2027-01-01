// Deepak Sharma Portfolio - Structured Content Data Source
// Directly aligned with PORTFOLIO_CONTENT.md and PORTFOLIO_AUDIT_REPORT.md

export const PORTFOLIO_DATA = {
  profile: {
    name: "Deepak Sharma",
    title: "Full-Stack Developer | AI Engineer | Industrial IoT Developer",
    badge: "B.Tech – Industrial IoT Engineering (Class of 2027)",
    college: "Priyadarshini College of Engineering, Nagpur",
    location: "Nagpur, Maharashtra, India",
    availability: "Open to Software Engineering Internships & Technical Collaborations (Nagpur / Remote / Relocation)",
    email: "ds269202@gmail.com",
    githubUrl: "https://github.com",
    linkedinUrl: "https://linkedin.com",
    resumeUrl: "#/contact",
    heroHeadline: "Engineering at the Intersection of Physical Systems, Scalable Web Platforms, and Applied AI.",
    heroSubpitch: "I design and construct end-to-end systems that connect the physical world to cloud intelligence—ranging from ESP32 edge telemetry and computer vision pipelines to responsive Next.js web applications and autonomous Model Context Protocol (MCP) workflows.",
    twoLineIntro: "Based in Nagpur, India, pursuing a B.Tech in Industrial IoT Engineering at Priyadarshini College of Engineering (Class of 2027). Dedicated to solving real-world data acquisition, web architecture, and automation challenges through disciplined systems engineering."
  },

  pillars: [
    {
      id: "web",
      num: "01",
      title: "Full-Stack Web Systems",
      subtitle: "Modular, Type-Safe Architecture",
      accent: "blue",
      desc: "Developing server-rendered web applications and clean RESTful APIs. Focused on component isolation, sub-second data synchronization, and normalized database design.",
      stack: ["React", "Next.js", "TypeScript", "Node.js", "FastAPI", "Tailwind CSS", "PostgreSQL", "MongoDB"]
    },
    {
      id: "ai",
      num: "02",
      title: "Applied AI & Agentic Systems",
      subtitle: "Beyond Wrapper Scripts",
      accent: "emerald",
      desc: "Designing custom Model Context Protocol (MCP) servers, gstack multi-agent review workflows, claude-mem persistent memory streams, and Caveman compressed context architectures. Automating complex systems with schema-governed tools.",
      stack: ["Python", "MCP SDK", "gstack Workflows", "claude-mem", "FastMCP", "Caveman Compression", "Scikit-learn", "Career-Ops", "n8n"]
    },
    {
      id: "iot",
      num: "03",
      title: "Industrial IoT & Edge Telemetry",
      subtitle: "Low-Level Silicon to Cloud",
      accent: "amber",
      desc: "Developing C++ firmware on ESP32-S3 microcontrollers. Capturing sensor telemetry via I2C/SPI and publishing reliably via MQTT with FreeRTOS multi-core task scheduling.",
      stack: ["C++", "ESP32-S3", "FreeRTOS", "MQTT (QoS 1)", "I2C / SPI / UART", "Sensor Hardware", "DMA Buffers"]
    }
  ],

  projects: [
    {
      id: "smart-glasses",
      title: "ESP32-S3 AI Smart Glasses Prototype",
      tagline: "7th Sem Final Year Project (29-6-2026 to 30-11-2026) — Wearable edge-computing hardware prototype integrating optical capture, voice recording, and low-latency cloud multimodal AI inference.",
      category: "Edge & IoT",
      status: "7th Sem Final Year Project · 29-6-2026 to 30-11-2026",
      featured: true,
      accent: "amber",
      image: "assets/images/carousel/tc_01_smart_glasses.jpg",
      summary: "Wearable edge prototype integrating camera capture, I2S digital audio recording, and cloud multimodal AI inference on an ESP32-S3 dual-core microcontroller.",
      tech: ["ESP32-S3", "C++", "FreeRTOS", "OV2640 Camera", "I2S Digital Mic", "PSRAM DMA", "FastAPI Relay", "Multimodal AI API"],
      problem: "Commercial wearable AI devices typically rely on bulky, power-intensive application processors running full mobile operating systems, introducing high thermal output, poor battery endurance, and substantial manufacturing cost. The challenge was orchestrating camera capture, digital audio sampling, Wi-Fi networking, and TLS 1.3 streaming on a sub-$10 microcontroller with strict memory limits.",
      solution: "A modular C++ firmware architecture built on FreeRTOS. By segregating network communication and sensor capture across the ESP32-S3's dual Xtensa cores and allocating high-resolution image and audio buffers directly into 8MB Octal PSRAM via dedicated DMA channels, the prototype achieves reliable end-to-end edge-to-cloud multimodal querying.",
      architectureAscii: `+-----------------------------------------------------------------------+
|                    ESP32-S3 FIRMWARE ARCHITECTURE                     |
|                                                                       |
|  [Hardware Peripherals]           [Memory Layout]      [FreeRTOS Cores]
|   OV2640 Camera ---DVP/DMA----> [8MB Octal PSRAM]                     |
|                                         ^                             |
|   I2S Microphone --DMA Stream-> [Audio PCM Buffer]                    |
|                                         |                             |
|                           [Multipart Packager] ---> [Core 0: TLS/WiFi]|
+-------------------------------------------------------------|---------+
                                                              | HTTPS POST
                                                              v
+-----------------------------------------------------------------------+
|                    CLOUD MULTIMODAL BACKEND                           |
|      [FastAPI Ingest Relay] ====> [Multimodal Vision-Language API]    |
+-----------------------------------------------------------------------+`,
      challenges: [
        {
          issue: "Internal Heap Starvation",
          resolution: "Initial high-resolution frame allocations caused instant ESP32 panics due to internal 512KB SRAM exhaustion. Resolved by forcing all camera and audio frame buffers into external 8MB PSRAM via heap_caps_malloc(size, MALLOC_CAP_SPIRAM), reserving internal SRAM strictly for FreeRTOS scheduling."
        },
        {
          issue: "TLS Cryptographic Latency",
          resolution: "Performing TLS handshakes on the same thread as camera capture dropped video frames. Resolved by pinning TLS socket management to Core 0 while isolating hardware camera sampling to Core 1 via xTaskCreatePinnedToCore."
        }
      ],
      implemented: [
        "On-demand optical frame capture at QVGA/SVGA resolutions",
        "Multi-core FreeRTOS task isolation (Core 0: Wi-Fi/TLS; Core 1: Camera/I2S DMA)",
        "External PSRAM heap allocation preventing internal SRAM exhaustion",
        "Multipart HTTP/TLS binary streaming to cloud backend gateway"
      ],
      planned: [
        "On-device voice activity detection (VAD) to trigger captures autonomously",
        "Custom compact PCB routing to replace prototype development rig",
        "On-board bone-conduction audio playback output"
      ],
      learnings: "Deepened practical mastery of FreeRTOS task synchronization, DMA channels, and memory management constraints when bridging constrained embedded silicon with modern cloud AI."
    },
    {
      id: "agentic-mcp",
      title: "Agentic AI & Custom Model Context Protocol (MCP) Server",
      tagline: "Standardized tool-calling infrastructure conforming to the Model Context Protocol (MCP) specification connecting LLMs to localized developer tools.",
      category: "AI & Agentic",
      status: "Working MCP Server & Automation Workflows",
      featured: true,
      accent: "emerald",
      image: "assets/images/carousel/tc_02_agentic_mcp.jpg",
      summary: "Modular MCP server implementation exposing database query tools and filesystem inspection to LLM agents with automated n8n webhook pipelines, gstack virtual team review gates, and claude-mem persistent memory streams.",
      tech: ["Model Context Protocol (MCP)", "gstack Workflows", "claude-mem", "Caveman Compression", "FastMCP", "Python", "TypeScript", "JSON-RPC 2.0", "n8n Automations", "Pydantic Schemas"],
      problem: "Standard LLM chat applications cannot interact with private developer environments or operational databases. Conventional proprietary function-calling scripts require brittle, provider-specific wrappers that must be re-architected whenever underlying model endpoints change.",
      solution: "A modular MCP server developed conforming to the official Model Context Protocol specification. The server exposes strictly typed tools, prompts, and resources over standard I/O (stdio), allowing any MCP-compatible client to safely inspect local schemas, run parameterized database lookups, and trigger asynchronous n8n automations.",
      architectureAscii: `+-----------------------------------------------------------------------+
|                        LLM HOST ENVIRONMENT                           |
|        [AI Reasoning Engine] <=======> [MCP Client (Claude/IDE)]      |
+-------------------------------------------|---------------------------+
                                            | JSON-RPC 2.0 (stdio)
                                            v
+-----------------------------------------------------------------------+
|                        CUSTOM MCP SERVER                              |
|   [Protocol Parser] ---> [Pydantic Schema Validator] ---> [Router]    |
|                                                              |        |
|            +-------------------------------------------------+        |
|            |                              |                           |
|            v                              v                           v
|   [DB Query Tool]               [Log Inspector Tool]         [n8n Webhook]
+------------|------------------------------|---------------------------+`,
      challenges: [
        {
          issue: "Non-Deterministic Parameter Generation",
          resolution: "LLMs frequently produced slight variations in parameter naming, leading to rejected function calls. Enforced strict Pydantic schemas with detailed docstring parameter descriptions, returning schema-compliant error objects that prompt the LLM to auto-correct arguments on retry."
        },
        {
          issue: "Process Deadlocks over Stdio",
          resolution: "Long-running tool executions blocked stdio streams, causing client timeouts. Implemented non-blocking asynchronous execution handlers, returning immediate execution tickets while dispatching heavy tasks to background workers."
        }
      ],
      implemented: [
        "Standardized JSON-RPC 2.0 message parsing over standard input/output (stdio)",
        "Parameter validation using strict Pydantic schemas with self-correcting error contracts",
        "Safe sandboxed file inspection preventing directory traversal attacks",
        "Automated n8n webhook triggers dispatched asynchronously upon approved tool execution"
      ],
      planned: [
        "Transport layer expansion to Server-Sent Events (SSE) for remote network hosting",
        "Fine-grained token-based authentication for multi-tenant MCP deployments"
      ],
      learnings: "Gained early-mover proficiency in the Model Context Protocol, mastering defensive schema engineering for non-deterministic AI clients."
    },
    {
      id: "iiot-telemetry",
      title: "Industrial IoT Telemetry & Real-Time Monitoring System",
      tagline: "An end-to-end telemetry system capturing real-time environmental metrics with edge filtering and a live WebSocket dashboard.",
      category: "Edge & IoT",
      status: "Working Hardware-Software System",
      featured: true,
      accent: "blue",
      image: "assets/images/carousel/tc_03_iiot_telemetry.jpg",
      summary: "Distributed sensor network architecture featuring edge noise filtering, resilient MQTT communication loops, and a WebSocket-powered live monitoring dashboard.",
      tech: ["ESP32", "ESP8266", "MQTT (QoS 1)", "Mosquitto Broker", "Node.js", "WebSockets", "React", "MongoDB"],
      problem: "Industrial facilities require continuous monitoring of ambient operational conditions to safeguard sensitive equipment. Commercial telemetry systems are expensive and proprietary, whereas basic IoT hobby projects collapse under network disconnects, noisy sensor signals, or server downtime.",
      solution: "A distributed telemetry pipeline utilizing ESP32/ESP8266 microcontrollers connected to calibrated physical sensors. Firmware executes local rolling-average data filtering and publishes metrics via MQTT to an Eclipse Mosquitto broker. A backend ingestion service persists metrics to a database and broadcasts updates to connected clients via WebSockets.",
      architectureAscii: `+-----------------------------------------------------------------------+
|                    EDGE HARDWARE LAYER (ESP32 Nodes)                  |
|  [Sensors (I2C/Analog)] ---> [Rolling Median Filter]                  |
|                                     |                                 |
|                             [MQTT Client (QoS 1)]                     |
+-------------------------------------|---------------------------------+
                                      | MQTT / TCP (Port 1883)
                                      v
+-----------------------------------------------------------------------+
|                    CENTRAL TELEMETRY BROKER & SERVICE                 |
|   [Mosquitto Broker] ===> [Backend Ingestion] ===> [Time-Series DB]   |
+-------------------------------------|---------------------------------+
                                      | WebSockets (WSS)
                                      v
+-----------------------------------------------------------------------+
|                    OPERATOR DASHBOARD (React / Next.js)               |
|            [Live Metric Gauges] <---> [Time-Series Trends]            |
+-----------------------------------------------------------------------+`,
      challenges: [
        {
          issue: "Network Drop Firmware Freezes",
          resolution: "Intermittent Wi-Fi signals caused traditional synchronous MQTT client libraries to block the entire microcontroller execution loop. Re-engineered firmware connection routines into non-blocking asynchronous state machines using hardware watchdog timers to ensure autonomous recovery."
        },
        {
          issue: "Sensor Electrical Noise Spikes",
          resolution: "Resistive sensors occasionally returned aberrant null or maximum readings due to EMI interference. Implemented a 5-sample rolling median filter in firmware, discarding statistically impossible single-cycle excursions before dispatch."
        }
      ],
      implemented: [
        "Non-blocking asynchronous Wi-Fi and MQTT reconnection loops with exponential backoff",
        "Edge median filtering algorithm rejecting momentary voltage/sensor spikes before transmission",
        "Real-time bi-directional telemetry broadcast over WebSockets to client dashboards",
        "Historical data logging with structured timestamp indexing in time-series format"
      ],
      planned: [
        "Cellular fallback (SIM800L module) for remote deployments without Wi-Fi",
        "Automated SMS/Telegram emergency alerts triggered when metrics breach critical thresholds"
      ],
      learnings: "Mastered publish-subscribe messaging patterns, Quality of Service (QoS 1) contracts, and edge computing trade-offs under real-world network turbulence."
    },
    {
      id: "fullstack-saas",
      title: "Production-Ready Full-Stack SaaS Application",
      tagline: "A scalable, multi-tenant web platform featuring role-based access control, responsive dashboards, and type-safe API communication.",
      category: "Full-Stack",
      status: "Functional Web Application / Working MVP",
      featured: false,
      accent: "blue",
      image: "assets/images/carousel/tc_04_fullstack_saas.jpg",
      summary: "Full-stack web application demonstrating enterprise patterns: secure authentication, role-based access control (RBAC), structured schemas, and sub-second client transitions.",
      tech: ["Next.js (App Router)", "React", "TypeScript", "Tailwind CSS", "Node.js", "Express", "MongoDB", "JWT Auth", "Docker"],
      problem: "Many web applications suffer from architectural coupling between client and server layers, leading to uncontrolled client-side re-renders, slow database queries (the N+1 query problem), and inconsistent authorization checks across API endpoints.",
      solution: "A decoupled architecture combining a Next.js App Router client with a robust backend API service. The frontend leverages React Server Components (RSC) for optimized initial payload delivery, while the API enforces strict input validation schemas and indexed database queries.",
      architectureAscii: `+-----------------------------------------------------------------------+
|                    CLIENT TIER (Next.js & TypeScript)                 |
|  [Server Components: SSR] <=====> [Interactive Client State Hooks]    |
+-------------------------------------|---------------------------------+
                                      | JSON over HTTPS (JWT Cookies)
                                      v
+-----------------------------------------------------------------------+
|                    APPLICATION API SERVICE (Node.js / Express)        |
|    [Auth Middleware] ---> [Zod Schema Validator] ---> [Services]      |
+-------------------------------------|---------------------------------+
                                      | Parameterized Queries
                                      v
+-----------------------------------------------------------------------+
|                    DATABASE PERSISTENCE (MongoDB)                     |
|           [Indexed Collections] <---> [Connection Pool]               |
+-----------------------------------------------------------------------+`,
      challenges: [
        {
          issue: "SSR State Hydration Discrepancies",
          resolution: "Next.js server-rendered HTML diverged from client state due to browser-specific storage access during initial render. Re-architected client component boundaries, utilizing useEffect lifecycle mounts for client-only state while keeping core layout components purely server-rendered."
        },
        {
          issue: "Unauthorized Route Exploitation",
          resolution: "Client-side route shielding was vulnerable to direct manual API invocations. Implemented server-side token validation middleware that independently verifies cryptographic signatures on every sensitive API endpoint."
        }
      ],
      implemented: [
        "Secure authentication flow with hashed passwords, token refresh, and protected routes",
        "Role-based permissions distinguishing administrators, team members, and view-only accounts",
        "Interactive data dashboard featuring dynamic sorting, filtering, and data creation",
        "Mobile-responsive layout strictly compliant with dark/light theme tokens"
      ],
      planned: [
        "Automated billing and subscription management via Stripe Webhook integration",
        "Multi-tenant organization workspace switching with team invite links"
      ],
      learnings: "Mastered full-stack TypeScript patterns ensuring type-safety from database queries to UI components, with clean RESTful endpoint contracts."
    },
    {
      id: "anomaly-detection",
      title: "Machine Learning Multivariate Anomaly Detection Pipeline",
      tagline: "An unsupervised machine learning pipeline designed to detect operational anomalies in multivariate sensor and telemetry streams.",
      category: "AI & Agentic",
      status: "Validated ML Model & Pipeline",
      featured: false,
      accent: "emerald",
      image: "assets/images/carousel/tc_05_anomaly_detection.jpg",
      summary: "End-to-end data processing and machine learning pipeline in Python to detect anomalous operating states, equipment degradation, and irregular activity patterns in time-series telemetry.",
      tech: ["Python", "NumPy", "Pandas", "Scikit-learn", "Isolation Forest", "FastAPI", "Matplotlib", "Seaborn"],
      problem: "Industrial machines and complex software systems emit continuous streams of multivariate telemetry. Detecting imminent failures using static threshold alarms fails because catastrophic events are often preceded by subtle shifts across multiple correlated variables that appear completely normal when evaluated individually.",
      solution: "An unsupervised anomaly detection pipeline utilizing Scikit-learn. The pipeline automates raw data cleaning, imputes missing timestamps, computes rolling statistical features, and trains Isolation Forest models to isolate multivariate outliers without requiring expensive labeled failure datasets.",
      architectureAscii: `+-----------------------------------------------------------------------+
|                    DATA PIPELINE & MODEL FLOW                         |
|  [Raw Telemetry] ---> [Imputation/Cleaning] ---> [Rolling Features]   |
|                                                         |             |
|                                                [RobustScaler Norm]    |
|                                                         |             |
|                                                [Isolation Forest]     |
|                                                         |             |
|  [Anomaly Visualization] <--- [FastAPI Batch Scorer] <--+ (Outliers)  |
+-----------------------------------------------------------------------+`,
      challenges: [
        {
          issue: "Extreme Class Imbalance",
          resolution: "Nominal operating data comprised over 99% of total samples, rendering standard supervised classification techniques ineffective. Adopted unsupervised Isolation Forest modeling, which isolates anomalies based on path lengths in randomized trees rather than relying on labeled target distributions."
        },
        {
          issue: "Single-Sample False Alerts",
          resolution: "Transient electrical noise created false-positive anomaly alarms. Added a temporal persistence filter: an anomaly alert is only confirmed if the anomaly score exceeds the threshold across three consecutive sampling windows."
        }
      ],
      implemented: [
        "Automated time-series pre-processing: missing value interpolation and timestamp alignment",
        "Rolling-window feature extraction: rolling mean, variance, and rate-of-change deltas",
        "Robust feature scaling mitigating distortion caused by extreme sensor outliers",
        "Unsupervised outlier scoring utilizing Isolation Forests with configurable contamination parameters"
      ],
      planned: [
        "Deep learning autoencoder model comparison (PyTorch / TensorFlow Lite)",
        "Streaming anomaly scoring integrated directly into the MQTT telemetry ingestion broker"
      ],
      learnings: "Acquired deep practical insight into feature engineering for time-series sensor telemetry and unsupervised machine learning architectures."
    },
    {
      id: "ghostwriting-2025",
      title: "Technical Ghostwriting at RapidXAI (2025)",
      tagline: "AI systems technical ghostwriting, executive thought leadership, and client account publishing execution across LLM and agentic engineering topics in 2025.",
      category: "Technical Ghostwriting · AI Systems",
      status: "2025 · RapidXAI Engagement",
      featured: true,
      accent: "emerald",
      image: "",
      summary: "2025 Technical Ghostwriting & Account Management engagement translating modern LLM architectures, MCP tooling, and applied AI workflows into high-authority technical deliverables.",
      tech: ["Technical Ghostwriting", "LLM Architectures", "Agentic Workflows", "Account Management", "Editorial QA", "Developer Docs"],
      problem: "AI founders and engineering leaders need deeply accurate technical writing and documentation that resonates with both developers and decision-makers, without generic marketing fluff.",
      solution: "Structured technical research pipelines converting papers, repos, and engineering interviews into publication-ready articles, architecture breakdowns, and predictable multi-client delivery schedules.",
      architectureAscii: `+-----------------------------------------------------------------------+
|             2025 TECHNICAL GHOSTWRITING WORKFLOW (RAPIDXAI)           |
|                                                                       |
|  [Technical Research] ---> [Voice & Positioning] ---> [Arch Drafts]   |
|  (LLMs / MCP / Agents)      (Founder Persona)        (Code & Flows)  |
|                                                           |           |
|  [Client Sign-off & Publishing] <--- [Editorial Accuracy QA] <-------+  |
+-----------------------------------------------------------------------+`,
      challenges: [
        {
          issue: "Technical Depth vs. Executive Clarity",
          resolution: "Paired concrete system architecture explanations and workflow diagrams with sharp strategic framing so posts stayed credible to senior engineers while driving client growth goals."
        },
        {
          issue: "Consistent Multi-Account Delivery",
          resolution: "Managed editorial calendars, feedback loops, and technical accuracy reviews across concurrent accounts to guarantee zero missed publishing windows in 2025."
        }
      ],
      implemented: [
        "Deep-dive technical ghostwriting on LLMs, RAG, and agentic AI workflows",
        "Founder-voice technical positioning and structured editorial pipelines",
        "End-to-end client account communication and deliverable QA in 2025"
      ],
      planned: [
        "Interactive engineering case-study series bridging IIoT and Agentic AI"
      ],
      learnings: "Sharpened technical synthesis, concise engineering storytelling, and direct client account execution in fast-moving AI teams."
    }
  ],

  experience: {
    roles: [
      {
        title: "Technical Ghostwriting & Account Management",
        company: "RapidXAI",
        type: "Engagement / Contract",
        period: "2025",
        summary: "Authored high-impact technical ghostwriting and documentation in 2025, deconstructing complex artificial intelligence concepts, modern LLM architectures, and agentic frameworks for developer and executive audiences. Managed client account deliverables, publishing roadmaps, and technical accuracy reviews."
      },
      {
        title: "Independent Full-Stack & Micro-IoT Engineer",
        company: "Freelance Solutions",
        type: "Independent Projects",
        period: "2023 – Present",
        summary: "Developed custom responsive web applications with React, Next.js, and Tailwind CSS. Built secure RESTful API integrations and configured microcontroller circuits (ESP32/Arduino) with cloud telemetry pipelines."
      },
      {
        title: "B.Tech in Industrial IoT Engineering",
        company: "Priyadarshini College of Engineering, Nagpur",
        type: "Undergraduate Degree",
        period: "2023 – 2027 (Expected)",
        summary: "Rigorous academic training in microprocessor architecture, signal conditioning, embedded systems programming, sensor networks, digital electronics, and computer networks."
      }
    ],
    timeline: [
      { year: "2023", title: "Commenced B.Tech in Industrial IoT Engineering", desc: "Priyadarshini College of Engineering, Nagpur. Focus on C++, circuit theory, and microprocessors." },
      { year: "2023–2024", title: "Full-Stack Expansion & Embedded Telemetry", desc: "Mastered TypeScript, React, and REST APIs. Integrated ESP32 nodes with MQTT brokers and web dashboards." },
      { year: "2025", title: "Technical Ghostwriting & Account Management at RapidXAI", desc: "Authored technical AI ghostwriting, research documentation, and managed client technical communications." },
      { year: "29 Jun 2026 – 30 Nov 2026", title: "7th Sem Final Year Project: ESP32-S3 AI Smart Glasses", desc: "Engineered ESP32-S3 AI Smart Glasses prototype alongside custom MCP servers and ML anomaly pipelines." },
      { year: "2027", title: "Projected B.Tech Graduation", desc: "Targeting high-impact Software Engineering, AI Systems, or IoT Platform roles." }
    ]
  },

  skills: [
    {
      domain: "Programming Languages",
      icon: "code",
      items: ["Python", "C++", "TypeScript", "JavaScript", "SQL", "C"],
      desc: "Python for AI/ML pipelines, FastAPI services, and MCP servers; C++/C for ESP32/ESP8266 FreeRTOS firmware and direct hardware register access; TypeScript for type-safe full-stack web platforms; SQL for normalized relational querying."
    },
    {
      domain: "Frontend Web Development",
      icon: "layout",
      items: ["React", "Next.js (App Router)", "Tailwind CSS", "TypeScript", "HTML5", "CSS3"],
      desc: "Constructing modular, responsive web interfaces utilizing React Server Components for optimal first-load speeds and scalable design systems with Tailwind CSS."
    },
    {
      domain: "Backend Web Development & APIs",
      icon: "server",
      items: ["Node.js", "FastAPI", "Express.js", "RESTful APIs", "WebSockets"],
      desc: "Building high-performance asynchronous API endpoints in FastAPI with automatic OpenAPI docs, and Node.js/Express middleware for JWT auth and real-time WebSocket streaming."
    },
    {
      domain: "Databases & Data Persistence",
      icon: "database",
      items: ["PostgreSQL", "MongoDB", "SQLite", "Prisma ORM", "Mongoose"],
      desc: "Designing structured relational schemas in PostgreSQL for transactional data integrity, MongoDB for flexible JSON telemetry ingestion, and SQLite for lightweight local storage."
    },
    {
      domain: "Machine Learning & Computer Vision",
      icon: "cpu",
      items: ["NumPy", "Pandas", "Scikit-learn", "YOLO", "Matplotlib", "Seaborn"],
      desc: "Data wrangling and rolling feature extraction for multivariate sensor streams using Pandas/NumPy; training unsupervised Isolation Forest models; deploying YOLO for visual object detection."
    },
    {
      domain: "AI Engineering & Agentic Workflows",
      icon: "bot",
      items: ["Model Context Protocol (MCP)", "gstack (Agentic Workflows)", "claude-mem (Persistent Memory)", "Caveman (Context Compression)", "FastMCP", "RAG Pipelines", "Prompt Engineering"],
      desc: "Architecting custom MCP servers allowing AI agents to query developer databases safely; integrating gstack multi-agent review gates (CEO/Eng/QA), claude-mem long-term session memory streams, and Caveman ultra-dense context compression."
    },
    {
      domain: "Automation & Workflow Orchestration",
      icon: "zap",
      items: ["n8n", "Webhooks", "Automated AI Workflows", "Cron Automations"],
      desc: "Building multi-stage automated pipelines in n8n connecting incoming webhooks to AI model evaluations and notification endpoints; orchestrating scheduled background jobs."
    },
    {
      domain: "Industrial IoT & Embedded Systems",
      icon: "radio",
      items: ["ESP32 / ESP32-S3", "ESP8266", "Arduino", "MQTT (Mosquitto)", "FreeRTOS Basics", "I2C / SPI / UART", "Sensors"],
      desc: "Developing robust C++ firmware managing camera DVP interfaces, I2S digital audio recording, and PSRAM memory allocation; interfacing environmental sensors; publishing structured telemetry over MQTT with QoS 1."
    },
    {
      domain: "Developer Tools & DevOps",
      icon: "terminal",
      items: ["Git", "GitHub", "Career-Ops (ATS & Skill Proofs)", "Docker", "Linux / CLI Workflows", "Postman", "VS Code"],
      desc: "Maintaining clean Git version control with atomic commits; running Career-Ops provenance verification and structured schema audits; containerizing backend services with Docker; terminal-first workflows."
    }
  ],

  about: {
    journey: [
      {
        phase: "Phase 1: Silicon & Hardware Foundations",
        desc: "My journey started with raw electronics, digital logic, and microcontrollers. Writing C++ firmware for the ESP32 and ESP8266 taught me to think from the silicon up: configuring hardware registers, handling direct memory access (DMA), mitigating hardware bounce, and mastering I2C/SPI communication buses."
      },
      {
        phase: "Phase 2: Distributed Web Backends & Interfaces",
        desc: "I realized that edge devices are only as powerful as the systems receiving their data. To build complete end-to-end solutions, I expanded into full-stack web engineering: mastering TypeScript, constructing RESTful APIs with Node.js and FastAPI, structuring relational and NoSQL databases, and building responsive client dashboards in React and Next.js."
      },
      {
        phase: "Phase 3: Applied AI & Agentic Systems",
        desc: "My recent work focuses on applied AI systems engineering. Rather than simply querying black-box APIs, I focus on integrating machine learning models into real-world workflows: computer vision with YOLO, time-series anomaly detection with Scikit-learn, and building custom Model Context Protocol (MCP) servers that connect LLMs safely to local developer tools and databases."
      }
    ],
    principles: [
      {
        title: "1. First-Principles Architecture",
        desc: "Every engineering decision begins with data contracts, physical constraints, and potential failure modes. I avoid copy-paste solutions and bloated dependencies."
      },
      {
        title: "2. Resource Efficiency is Non-Negotiable",
        desc: "Whether managing 512KB of internal microcontroller SRAM or optimizing database query indices in a cloud environment, unnecessary computational overhead is treated as an architectural defect."
      },
      {
        title: "3. Honest System Boundaries",
        desc: "A prototype on a breadboard is an experimental validation, not a certified industrial appliance. I maintain strict transparency about project maturity, test coverage, and environmental limitations."
      },
      {
        title: "4. Resilience Over Optimism",
        desc: "Physical networks drop packets, sensors experience thermal drift, and external APIs time out. Reliable systems are designed with retry policies, fallback states, and non-blocking asynchronous architectures."
      }
    ]
  }
};
