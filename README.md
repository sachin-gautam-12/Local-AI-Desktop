<div align="center">

# 🌙 Luna — Local AI Desktop Assistant

### Your AI. Your Machine. Your Data. Nobody Else's.

Luna is a fully offline, privacy-first AI desktop assistant that runs powerful Large Language Models directly on your computer — no cloud, no API keys, no data leaks, ever.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](#-license)
[![Platform](https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows&logoColor=white)](#-installation-guide)
[![Version](https://img.shields.io/badge/Version-1.0.0-blue)](#)
[![Made with Electron](https://img.shields.io/badge/Electron-2B2E3A?logo=electron&logoColor=white)](https://www.electronjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![SQLite](https://img.shields.io/badge/SQLite-07405E?logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Ollama](https://img.shields.io/badge/Ollama-Local%20LLM-000000)](https://ollama.com/)
[![Llama 3.2](https://img.shields.io/badge/Model-Llama%203.2-8A2BE2)](#)
[![Qwen 2.5](https://img.shields.io/badge/Model-Qwen%202.5-FF6F00)](#)
[![PRs Welcome](https://img.shields.io/badge/PRs-Welcome-brightgreen.svg)](#-contributing-guide)
[![Offline First](https://img.shields.io/badge/Offline-First-critical)](#)

<br/>

**[Features](#-key-features) • [Architecture](#-architecture) • [Installation](#-installation-guide) • [Usage](#-usage-guide) • [Roadmap](#-future-improvements) • [Contributing](#-contributing-guide)**

</div>

---

## 📖 Table of Contents

1. [Introduction](#-introduction)
2. [Problem Statement](#-problem-statement)
3. [Key Features](#-key-features)
4. [Technology Stack](#-technology-stack)
5. [Architecture](#-architecture)
6. [Folder Structure](#-folder-structure)
7. [Installation Guide](#-installation-guide)
8. [Running the Project](#-running-the-project)
9. [Usage Guide](#-usage-guide)
10. [Screenshots](#-screenshots)
11. [Demo Video](#-demo-video)
12. [Application Workflow](#-application-workflow)
13. [Privacy & Security](#-privacy--security)
14. [Performance](#-performance)
15. [Future Improvements](#-future-improvements)
16. [Hackathon Submission](#-hackathon-submission)
17. [Challenges Faced](#-challenges-faced)
18. [Lessons Learned](#-lessons-learned)
19. [Contributing Guide](#-contributing-guide)
20. [License](#-license)
21. [Author](#-author)
22. [Support](#-support)
23. [Acknowledgements](#-acknowledgements)

---

## 🌟 Introduction

**Luna** is a local-first AI desktop assistant built for people who want the power of modern conversational AI **without handing their data to a third-party server**.

Every large language model that powers Luna — whether it's **Llama 3.2** or **Qwen 2.5** — runs entirely on the user's own machine through **Ollama**. There is no external API call, no telemetry, and no internet requirement once the models are downloaded. Everything — chat history, memory, and personal context — is stored in a local **SQLite** database that never leaves the device.

### Why was Luna built?

Modern AI assistants like ChatGPT, Copilot, and Gemini are incredibly capable, but they all share the same fundamental limitation: **they require your data to leave your computer**. Every prompt, every file reference, every personal detail is transmitted to a remote server that you do not control.

Luna was built to answer a simple question:

> *"What if an AI assistant could be just as helpful, but never leave your laptop?"*

### What problem does it solve?

Luna eliminates the trade-off between **AI usefulness** and **data privacy**. It gives users a fully functional conversational assistant with memory, automation, and file search — while guaranteeing that nothing is ever uploaded anywhere.

### Who is it for?

- 🔐 Privacy-conscious individuals who don't want their conversations logged on someone else's server
- 🧑‍💻 Developers and engineers who want an offline coding/knowledge companion
- 🏢 Professionals working with sensitive or confidential information
- 🌐 Users in low-connectivity or no-connectivity environments
- 🎓 Students and researchers who want unlimited, free, local AI access

### What makes Luna unique?

| Differentiator | Description |
|---|---|
| 🛰️ **Zero Cloud Dependency** | No API keys, no accounts, no internet required after setup |
| 🧠 **Persistent Local Memory** | Remembers context across sessions, stored only on your device |
| 🔒 **Permission-Based Automation** | Nothing runs automatically without explicit user consent |
| ⚡ **Streaming Responses** | Real-time token streaming for a natural, responsive feel |
| 🗄️ **Transparent Storage** | All data lives in a plain, inspectable SQLite file you control |

---

## ❗ Problem Statement

Current mainstream AI assistants suffer from four core issues:

### 1. Cloud Dependency
Nearly every popular AI assistant requires a persistent connection to a remote server. If the service goes down, is rate-limited, or discontinued, the assistant stops working entirely.

### 2. Privacy Issues
User conversations, files, and behavioral data are frequently logged, analyzed, and sometimes used for model training or advertising — often with limited transparency about retention policies.

### 3. Internet Dependency
Cloud-based AI is unusable in offline environments: flights, remote locations, secure facilities, or areas with unreliable connectivity.

### 4. Latency & Slow Responses
Every request has to travel to a remote data center and back, introducing network latency on top of model inference time — compounded further during peak load or throttling.

### ✅ How Luna Solves These Problems

| Problem | Luna's Solution |
|---|---|
| Cloud Dependency | Runs 100% locally via Ollama — works with zero internet after model download |
| Privacy Issues | No data ever leaves the device; no accounts, no telemetry, no analytics |
| Internet Dependency | Fully functional in airplane mode, no Wi-Fi required |
| Slow Responses | Local inference + streaming eliminates network round-trip latency |

---

## ✨ Key Features

### 🗨️ Local AI Chat
**Description:** A real-time conversational interface powered entirely by local LLMs (Llama 3.2 / Qwen 2.5) served through Ollama.
**Benefits:** No API costs, no rate limits, no internet dependency, complete conversational privacy.
**Technical Implementation:** The Electron renderer sends user prompts via IPC to the Node.js backend, which forwards requests to Ollama's local REST API (`http://localhost:11434`) and streams the response back to the UI token-by-token.

### 🌊 Streaming Responses
**Description:** Tokens are displayed as they are generated instead of waiting for the full response.
**Benefits:** Creates a fast, natural, "typing" experience and improves perceived performance.
**Technical Implementation:** Implemented using Node.js readable streams that parse Ollama's chunked JSON responses and emit incremental IPC events (`stream-chunk`) to the renderer process for live DOM updates.

### 🧠 Persistent Memory
**Description:** Luna remembers key facts, preferences, and context from prior conversations.
**Benefits:** Enables continuity across sessions without repeating context, mimicking long-term memory.
**Technical Implementation:** Extracted memory entries are stored as structured rows in a dedicated `memory` table in SQLite and re-injected into the model's context window at the start of relevant conversations.

### 📚 Conversation History
**Description:** All chats are saved, timestamped, and retrievable.
**Benefits:** Users can revisit, search, or continue past conversations at any time.
**Technical Implementation:** Each message is persisted via `better-sqlite3` into a `conversations` table linked by session ID, indexed for fast retrieval.

### 🔍 File Search
**Description:** Search and reference local files directly within the assistant.
**Benefits:** Turns Luna into a personal knowledge and document assistant without uploading files anywhere.
**Technical Implementation:** Uses Node's `fs` module combined with indexed metadata in SQLite to perform fast local file lookups, with file content optionally passed into the model context.

### 🛡️ Privacy Dashboard
**Description:** A dedicated UI panel showing exactly what data Luna has stored and where.
**Benefits:** Full transparency and user control — data can be inspected or deleted anytime.
**Technical Implementation:** Renders live statistics directly queried from the local SQLite database (row counts, storage size, last accessed data) with one-click purge functionality.

### 🤖 Permission-Based Automation
**Description:** Luna can perform local automation tasks, but only after explicit user approval.
**Benefits:** Prevents any unintended or unauthorized system actions — automation is opt-in, always.
**Technical Implementation:** A permission broker in the Node backend intercepts automation requests and blocks execution until a confirmation dialog is acknowledged by the user via IPC.

### 🧩 Local Models (Llama 3.2 / Qwen 2.5)
**Description:** Supports multiple locally-hosted open-weight models via Ollama.
**Benefits:** Users can choose the model that best fits their hardware and use case.
**Technical Implementation:** Model selection is passed as a parameter in the Ollama API request body (`model: "llama3.2:3b"` or `"qwen2.5"`), allowing hot-swapping without restarting the app.

### 🗄️ SQLite Storage
**Description:** A lightweight, embedded, file-based database stores all persistent application data.
**Benefits:** Zero external dependencies, blazing-fast reads/writes, fully portable data file.
**Technical Implementation:** `better-sqlite3` provides synchronous, high-performance bindings to SQLite directly within the Node.js backend process.

### ⚙️ Automation Engine
**Description:** Executes approved local tasks such as opening files or running simple scripted actions.
**Benefits:** Extends Luna beyond conversation into a genuine productivity tool.
**Technical Implementation:** A task-runner module in the backend maps recognized intents to whitelisted local system actions, gated by the permission system above.

---

## 🛠️ Technology Stack

| Technology | Purpose | Version | Why It Was Chosen |
|---|---|---|---|
| **Electron** | Cross-platform desktop app shell | Latest LTS | Enables building a native desktop experience using web technologies with full OS-level access |
| **Node.js** | Backend runtime | 18+ LTS | Non-blocking I/O ideal for streaming AI responses and handling local file/database operations |
| **JavaScript** | Core application logic | ES2022+ | Universal language across both Electron main and renderer processes |
| **HTML/CSS** | UI structure & styling | — | Lightweight, flexible, and fully customizable UI without a heavy frontend framework |
| **SQLite** | Embedded local database | 3.x | Serverless, zero-config, file-based storage perfect for a fully offline application |
| **better-sqlite3** | Node.js SQLite driver | Latest | Synchronous API offers significantly better performance than async alternatives for local use |
| **Ollama** | Local LLM runtime & model server | Latest | Simplifies running quantized open-weight models locally with a clean REST API |
| **Llama 3.2** | Conversational language model | 3B | Strong reasoning-to-size ratio, ideal for consumer hardware |
| **Qwen 2.5** | Alternative language model | 7B/14B | Excellent multilingual and reasoning performance as a secondary model option |

---

## 🏗️ Architecture

Luna follows a **layered, offline-first architecture** where every layer operates entirely on the local machine.

```
                    ┌────────────────────┐
                    │        User        │
                    └─────────┬──────────┘
                              │
                              ▼
                 ┌────────────────────────┐
                 │     Electron UI        │
                 │  (HTML / CSS / JS)     │
                 └───────────┬────────────┘
                              │  IPC (contextBridge)
                              ▼
                 ┌────────────────────────┐
                 │   Node.js Backend      │
                 │  (Main Process Logic)  │
                 └───────────┬────────────┘
                              │  REST (localhost)
                              ▼
                 ┌────────────────────────┐
                 │        Ollama          │
                 │   (Local Model Server) │
                 └───────────┬────────────┘
                              │
                              ▼
                 ┌────────────────────────┐
                 │  LLM (Llama 3.2/Qwen)  │
                 └───────────┬────────────┘
                              │  Streaming Tokens
                              ▼
                 ┌────────────────────────┐
                 │   Streaming Response   │
                 │  → back to Renderer    │
                 └───────────┬────────────┘
                              │
                              ▼
                 ┌────────────────────────┐
                 │   SQLite Database      │
                 │ (Memory / History)     │
                 └────────────────────────┘
```

### Layer Breakdown

- **User Layer:** The human interacting with Luna through natural language.
- **Electron UI Layer:** Renders the chat interface, memory panel, privacy dashboard, and settings — built with HTML/CSS/JS.
- **IPC Bridge:** Securely passes messages between the sandboxed renderer process and the privileged Node.js main process using Electron's `contextBridge` and `ipcRenderer`/`ipcMain`.
- **Node.js Backend:** Orchestrates requests, manages the database, enforces permissions, and communicates with Ollama.
- **Ollama Layer:** A local server exposing a REST API that loads and runs quantized LLMs entirely on-device.
- **LLM Layer:** The actual model (Llama 3.2 or Qwen 2.5) performing inference on the user's hardware (CPU/GPU).
- **Streaming Layer:** Token-by-token output is streamed back through the same chain in reverse, updating the UI live.
- **SQLite Layer:** Persists conversation history, memory entries, and settings — a single portable file on disk.

---

## 📁 Folder Structure

```
luna-ai-desktop-assistant/
│
├── src/
│   ├── main/                  # Electron main process (Node.js backend)
│   │   ├── ipc/                # IPC channel handlers
│   │   ├── db/                 # SQLite schema & queries (better-sqlite3)
│   │   ├── services/           # Ollama client, memory engine, automation engine
│   │   └── main.js             # Electron entry point
│   │
│   ├── renderer/               # Electron renderer process (UI)
│   │   ├── components/         # Chat window, sidebar, dashboard, settings
│   │   ├── styles/             # CSS stylesheets
│   │   ├── scripts/            # Renderer-side JS logic
│   │   └── index.html          # Main application window
│   │
│   └── preload/
│       └── preload.js          # contextBridge exposure layer
│
├── database/
│   └── luna.db                 # Local SQLite database (auto-generated)
│
├── assets/
│   ├── icons/                  # App icons
│   └── screenshots/            # README screenshots
│
├── docs/
│   └── ARCHITECTURE.md         # Extended architecture notes
│
├── package.json
├── electron-builder.yml         # Packaging configuration
├── .gitignore
├── LICENSE
└── README.md
```

**Folder Explanations:**

- `src/main/` — All privileged backend logic: database access, Ollama communication, IPC handling, automation permissions.
- `src/renderer/` — Everything the user sees and interacts with directly.
- `src/preload/` — The secure bridge exposing only whitelisted functions to the renderer, keeping Electron's context isolation intact.
- `database/` — The physical SQLite file holding all persistent user data.
- `assets/` — Static assets used by the application and documentation.
- `docs/` — Supplementary technical documentation.

---

## 🚀 Installation Guide

### Prerequisites

Make sure the following are installed on your **Windows** machine before proceeding:

| Requirement | Minimum Version | Download Link |
|---|---|---|
| **Node.js** | 18.x LTS or higher | [nodejs.org](https://nodejs.org/) |
| **Git** | Latest | [git-scm.com](https://git-scm.com/) |
| **Ollama** | Latest | [ollama.com](https://ollama.com/) |
| **Windows** | 10 / 11 (64-bit) | — |

> 💡 **Tip:** Verify installations by running `node -v`, `git --version`, and `ollama --version` in your terminal.

### Step-by-Step Installation

**1. Clone the repository**
```bash
git clone https://github.com/sachin-gautam-12/luna-ai-desktop-assistant.git
```

**2. Navigate into the project directory**
```bash
cd luna-ai-desktop-assistant
```

**3. Install project dependencies**
```bash
npm install
```

**4. Pull the required local AI model via Ollama**
```bash
ollama pull llama3.2:3b
```

> ⚠️ **Warning:** Model downloads can be several gigabytes in size. Ensure you have a stable connection and sufficient disk space before pulling models.

---

## ▶️ Running the Project

Run the following commands **in order**:

```bash
# 1. Clone the repository (if not already done)
git clone https://github.com/sachin-gautam-12/luna-ai-desktop-assistant.git

# 2. Move into the project folder
cd luna-ai-desktop-assistant

# 3. Install all Node.js dependencies
npm install

# 4. Start the Ollama model server
ollama serve

# 5. Pull the AI model (only required once)
ollama pull llama3.2:3b

# 6. Launch the Luna desktop application
npm start
```

### Command Explanations

| Command | Purpose |
|---|---|
| `git clone ...` | Downloads the full project source code to your machine |
| `cd luna-ai-desktop-assistant` | Enters the project's root directory |
| `npm install` | Installs all dependencies listed in `package.json`, including Electron and better-sqlite3 |
| `ollama serve` | Starts the local Ollama server that hosts and runs the LLMs |
| `ollama pull llama3.2:3b` | Downloads the Llama 3.2 (3B parameter) model to your local machine |
| `npm start` | Launches the Electron application window |

> 📝 **Note:** `ollama serve` must remain running in the background while using Luna. Some Ollama installations start this service automatically after installation.

---

## 📘 Usage Guide

### 1. Starting the App
Launch Luna using `npm start`. The main chat window opens automatically, ready for input.

### 2. Chatting with Luna
Type a message in the input box and press **Enter**. Luna streams the response in real time.

```
You: What's the capital of France?
Luna: The capital of France is Paris. 🗼
```

### 3. Using Memory
Ask Luna to remember something, and reference it in a later session:

```
You: Remember that I prefer concise answers.
Luna: Got it — I'll keep responses short and to the point going forward.
```

### 4. File Search
Ask Luna to look something up in your local files:

```
You: Search my documents for "invoice_march".
Luna: Found 2 matching files: invoice_march_2026.pdf, invoice_march_draft.docx
```

### 5. Privacy Dashboard
Open the **Privacy** tab from the sidebar to view exactly what Luna has stored — memory entries, conversation count, and database size — with a one-click **Clear All Data** option.

### 6. Automation
Request an automation task; Luna will always ask for confirmation first:

```
You: Open my Downloads folder.
Luna: ⚠️ Permission required — Open the Downloads folder? [Allow] [Deny]
```

---

## 🖼️ Screenshots

> Replace the placeholders below with actual screenshots stored in `assets/screenshots/`.

| Screen | Preview |
|---|---|
| 🏠 Home | `assets/screenshots/home.png` |
| 💬 Chat | `assets/screenshots/chat.png` |
| 🧠 Memory | `assets/screenshots/memory.png` |
| 🛡️ Privacy Dashboard | `assets/screenshots/privacy.png` |
| ⚙️ Automation | `assets/screenshots/automation.png` |
| 🔧 Settings | `assets/screenshots/settings.png` |

---

## 🎥 Demo Video

A 3–5 minute demo video should showcase:

1. **Introduction (0:00–0:30):** Brief overview of what Luna is and its core value proposition.
2. **Local Chat Demo (0:30–1:30):** Live conversation showing streaming responses with zero internet connection active.
3. **Memory in Action (1:30–2:15):** Teaching Luna a preference, restarting the app, and showing it's remembered.
4. **File Search (2:15–3:00):** Searching and retrieving a local file through natural language.
5. **Privacy Dashboard (3:00–3:45):** Walking through stored data and demonstrating the data-clear feature.
6. **Automation & Permissions (3:45–4:30):** Triggering an automation task and showing the explicit permission prompt.
7. **Closing (4:30–5:00):** Recap of offline-first, privacy-first design and future roadmap.

---

## 🔄 Application Workflow

```
User Input
    │
    ▼
Electron Renderer (UI captures message)
    │
    ▼
IPC Channel (secure message passing)
    │
    ▼
Node.js Backend (request orchestration)
    │
    ▼
Ollama REST API (model inference request)
    │
    ▼
SQLite (context/memory retrieval & storage)
    │
    ▼
Streamed Response (back through IPC to UI)
```

Each request round-trips through this pipeline in milliseconds, with memory retrieval and storage happening asynchronously alongside model inference to minimize perceived latency.

---

## 🔐 Privacy & Security

Luna was designed with a **privacy-by-architecture** philosophy, not privacy-by-policy.

- **No Cloud Communication:** All inference happens via `localhost` calls to Ollama — no external network requests are made.
- **Fully Offline Capable:** Once models are downloaded, Luna functions with no internet connection whatsoever.
- **Local AI Only:** Every model runs on-device; your prompts and data are never seen by any third party.
- **Permission-Based Automation:** Any action that touches your file system or OS requires explicit, per-action user approval.
- **Local SQLite Storage:** All chats, memory, and settings live in a single `.db` file on your machine, which you fully own and can delete at any time.
- **No Telemetry:** Luna does not collect analytics, usage statistics, or crash reports by default.

> 🔒 **Note:** Because all data is local, **you** are responsible for backing up your `luna.db` file if you want to preserve your history and memory.

---

## ⚡ Performance

- **Fast Startup:** Electron's optimized bundling ensures the app window loads in a few seconds.
- **Streaming Output:** Token streaming means users see the first words of a response almost immediately, rather than waiting for full generation.
- **Offline Speed:** Without network round-trips, response latency is bound only by local hardware inference speed.
- **Low Latency Database Access:** `better-sqlite3`'s synchronous API delivers near-instant reads/writes for memory and history operations.

---

## 🗺️ Future Improvements

Luna's roadmap includes 25+ planned enhancements:

1. 🎙️ Voice Assistant Mode
2. 🗣️ Speech Recognition Input
3. 📄 PDF Chat (chat directly with documents)
4. 🔠 OCR for scanned documents/images
5. 🖼️ Image Understanding (vision models)
6. 🖥️ Desktop Automation (click, type, navigate apps)
7. 🌐 Browser Automation
8. 📧 Email Assistant Integration
9. 📅 Calendar Integration
10. ⏰ Smart Reminders
11. 🔎 RAG (Retrieval-Augmented Generation) support
12. 🧬 Local Embeddings Engine
13. 🤖 Autonomous AI Agent Mode
14. 👥 Multi-Agent Collaboration
15. 🧩 Plugin System for Third-Party Extensions
16. 🎨 Custom Themes & UI Personalization
17. 📱 Mobile Companion App
18. 🐧 Linux Support
19. 🍎 macOS Support
20. ☁️ Optional Encrypted Cloud Sync (opt-in only)
21. 🔐 Database Encryption at Rest
22. 🔄 Seamless Model Switching UI
23. 🧠 Support for Custom Fine-Tuned Models
24. 🛠️ Built-in AI Tooling (calculator, code runner, etc.)
25. 🔌 Third-Party API Integrations (optional, user-controlled)
26. 🗣️ Voice Cloning for Personalized TTS
27. 📊 Usage Analytics Dashboard (fully local)

---

## 🏆 Hackathon Submission

### Project Summary
Luna is a fully offline AI desktop assistant that proves powerful conversational AI doesn't require sacrificing user privacy or internet independence.

### Innovation
Combines local LLM inference (via Ollama), persistent local memory, and permission-gated automation into a single cohesive Electron application — a rare combination among consumer AI tools.

### Scalability
The modular architecture (separate IPC, service, and database layers) allows new models, features, and platforms to be added without restructuring the core application.

### Privacy
Privacy isn't a feature bolted on top — it's the foundational design principle. No cloud calls exist anywhere in the codebase by default.

### Offline-First
Luna is built to work with zero internet connectivity after initial setup, making it viable in secure, remote, or bandwidth-constrained environments.

### AI Capability
Leverages state-of-the-art open-weight models (Llama 3.2, Qwen 2.5) that rival much larger cloud models in everyday conversational tasks.

### Future Scope
A clear 25+ item roadmap spanning voice, vision, automation, and multi-platform support demonstrates long-term product vision beyond the hackathon submission.

### Why Luna Stands Out
Most hackathon AI projects are thin wrappers around cloud APIs. Luna demonstrates deeper systems engineering — local model orchestration, database design, IPC security, and a genuine privacy architecture — all shipped as a polished desktop product.

---

## 🧩 Challenges Faced

- **SQLite Concurrency:** Ensuring safe concurrent reads/writes from multiple IPC calls without corrupting the database required careful use of `better-sqlite3`'s synchronous transaction model.
- **Electron IPC Security:** Balancing usability with Electron's context isolation and `contextBridge` restrictions to avoid exposing unsafe Node APIs to the renderer.
- **Ollama Integration:** Managing the Ollama server lifecycle (starting, health-checking, and handling model-loading errors) from within an Electron app.
- **Streaming Implementation:** Correctly parsing Ollama's newline-delimited JSON stream and re-emitting it through IPC without dropped or out-of-order chunks.
- **Memory Design:** Deciding what qualifies as "memorable" information and how to summarize/prune it to avoid unbounded context growth.
- **Packaging:** Bundling a Node.js backend with native SQLite bindings (`better-sqlite3`) correctly across different Windows build targets using `electron-builder`.
- **Performance Tuning:** Balancing model size vs. response speed on consumer-grade hardware without a dedicated GPU.

---

## 🎓 Lessons Learned

Building Luna reinforced several important engineering lessons:

- Designing for **privacy-by-architecture** is far more robust than relying on policy or after-the-fact controls.
- **Local-first software** introduces unique engineering challenges (model management, storage, packaging) that cloud-based apps never have to solve.
- Electron's **process separation model** (main vs. renderer vs. preload) is essential to understand deeply before building anything security-sensitive.
- Real-time streaming UX dramatically improves perceived performance, even when total generation time is unchanged.
- Native Node modules like `better-sqlite3` require extra care during cross-platform packaging and must be tested on clean machines, not just the dev environment.
- Good permission UX (clear, specific, revocable) builds far more user trust than blanket "allow all" automation models.

---

## 🤝 Contributing Guide

Contributions are welcome and appreciated! To contribute to Luna:

**1. Fork the repository**
```bash
# Click "Fork" on GitHub, then clone your fork
git clone https://github.com/<your-username>/luna-ai-desktop-assistant.git
```

**2. Create a new branch**
```bash
git checkout -b feature/your-feature-name
```

**3. Make your changes and commit**
```bash
git add .
git commit -m "feat: add your feature description"
```

**4. Push your branch**
```bash
git push origin feature/your-feature-name
```

**5. Open a Pull Request**
Go to the original repository on GitHub and open a Pull Request describing your changes clearly.

> 💡 **Tip:** Please follow [Conventional Commits](https://www.conventionalcommits.org/) format (`feat:`, `fix:`, `docs:`, `refactor:`) for clear, structured commit history.

---

## 📄 License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2026 Sachin Kumar Singh

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
```

See the [LICENSE](LICENSE) file for full details.

---

## 👤 Author

<div align="center">

### Sachin Kumar Singh

Software Engineer | Building privacy-first, offline AI systems

[![GitHub](https://img.shields.io/badge/GitHub-sachin--gautam--12-181717?logo=github&logoColor=white)](https://github.com/sachin-gautam-12)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Sachin%20Kumar%20Singh-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/sachin-kumar-singh-5a193522a)

</div>

---

## ⭐ Support

If you find Luna useful or interesting:

- ⭐ **Star** this repository to show your support
- 🍴 **Fork** it to build your own version
- 🐛 **Open an Issue** for bugs or feature requests
- 💬 **Start a Discussion** to share ideas or ask questions

Every star helps this project reach more developers who care about privacy-first AI. 🙏

---

## 🙏 Acknowledgements

Luna wouldn't exist without these incredible open-source projects and communities:

- [Electron](https://www.electronjs.org/) — for making cross-platform desktop apps possible with web technology
- [Node.js](https://nodejs.org/) — for a fast, flexible backend runtime
- [SQLite](https://www.sqlite.org/) — for a rock-solid embedded database engine
- [Ollama](https://ollama.com/) — for making local LLM inference simple and accessible
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) — for a blazing-fast synchronous SQLite driver
- The broader **open-source AI community** — for pushing local, open-weight models forward every day

---

<div align="center">

### 🌙 Luna — AI that stays where it belongs. With you.

**Built with ❤️ and a strong belief in privacy-first software.**

*If this project inspired you, consider giving it a ⭐ — it genuinely helps.*

</div>
