# AGENTS.md — AI Agent Instructions

> This file is the **entry point** for any AI agent (GitHub Copilot, Cursor, Claude, GPT, etc.) operating in this repository.
> Read this file first before taking any action.

***

## Mandatory Directives (EVERY session, no exceptions)

1. **Ponytail MANDATORY (BLOCKING)** — before writing, modifying, or refactoring ANY code, you MUST read `.agents/skills/ponytail/SKILL.md` (or `~/.copilot/installed-plugins/ponytail/ponytail/skills/ponytail/SKILL.md`) and apply its rules: simplest solution, YAGNI first, stdlib/native before dependencies, one line before fifty. Never over-engineer.
   - Without reading the Ponytail skill first, the agent MUST NOT generate code.
   - If a solution needs more than the minimum complexity, the agent must explicitly justify it before implementing.
   - This directive takes priority over any agent style or architecture preference.
2. **Answer in caveman mode** — load `.agents/skills/caveman/SKILL.md` and respond with `/caveman` style: terse, compressed, technically complete. Less tokens, same accuracy.
3. **Graphify before/after code** — `graphify-out/graph.json` exists, so:
   - BEFORE answering codebase questions: `rtk graphify query "<question>"`
   - Relationships: `rtk graphify path "<A>" "<B>"` / `rtk graphify explain "<concept>"`
   - AFTER modifying code: `rtk graphify update .` — always, no excuses.
4. **RTK prefix** — every terminal command runs as `rtk <command>` when available.
5. **tgrep for search** — use `tgrep` as the primary CLI search tool for fast codebase searching (classes, functions, strings, configs). Ripgrep-compatible syntax: `tgrep "query"`, `tgrep "query" -g "*.jsx"`.
6. **Build** — `rtk npm run build:all`, never bare `npm run build`.
7. **Version on every change** — WHENEVER project files are modified:
   - Bump `version` in `package.json` (semantic: patch = fix/refactor, minor = feature, major = breaking).
   - Add an entry to `CHANGELOG.md` (Keep a Changelog format) describing the changes.
   - Both must stay in sync (same version in `package.json` and `CHANGELOG.md`).
8. **ZERO INVENTED LOCATIONS (Critical Business Rule)** — NEVER invent, assume, or hallucinate cities, communes, or project locations (e.g. NEVER mention Temuco, Valdivia, or any unconfirmed locality).
   - Official geographic scope is strictly **"el sur de Chile y Santiago"** (specifically Puerto Varas, Frutillar / Llanquihue en el sur, y Santiago / Región Metropolitana).
   - In all copy, SEO, Open Graph, Twitter cards, LLM manifests, API schemas, and marketing texts, always summarize coverage strictly as **"el sur de Chile y Santiago"**.
   - Specific project names and locations MUST ONLY come directly from live database / API queries (`/api/v1/proyectos`). Assuming unconfirmed cities is a severe violation.
9. **API-First & CMS-First (Critical Architecture Rule)** — ALL editable content, hero images, texts, menus, projects, prices, and advisors MUST always come from the backend API / CMS (`/api/v1/pages/{slug}`, `/api/v1/proyectos`, `/api/v1/asesores`, etc.) whenever possible.
   - NEVER ignore or overwrite live API/CMS fields (such as `hero.image_url`, section `title`/`subtitle`/`content`, or `data.items`) with hardcoded static values. Static data is allowed ONLY as an initial fallback when the API field is absent/null.
   - Always resolve relative CMS/Curator image URLs with `resolveApiUrl()` and render WYSIWYG `content` directly from the API.
10. **Reuse-First & Bootstrap-First (MANDATORY)** — priority is ALWAYS reusing existing project classes, components, hooks, and Bootstrap 5.3 native utilities/components before creating anything new.
- **Check existing code first:** search with `tgrep` / `graphify` before writing any component, helper, hook, or SCSS rule. Never duplicate existing patterns or UI primitives.
- **Reuse order:** (1) existing repo components/classes (`src/components/common/` — `BsModal`, `CountUp`, `EmptySection`, `Turnstile`; `src/components/sections/` — `HeroShell`, `CarouselNav`, etc.; `src/components/` — `ScrollAnim`, `SplitTitle`; `src/hooks/` — `usePageAssets`, `useSeo`, `useClickOutside`, `useBsTooltips`) -> (2) Bootstrap 5.3 native grid, utilities, and components -> (3) extend existing styles/components -> (4) create new custom code only when nothing above covers the case.
- Use grid first (`container`, `row`, `col-*`), plus Bootstrap spacing, flex, typography, color, border, shadow, visibility, and responsive embed utilities (`ratio ratio-16x9` for iframes).
- Reuse existing Bootstrap components: `btn`, `card`, `modal`, `navbar`, `dropdown`, `accordion`, `alert`, `badge`, `form-control`, `input-group`, `offcanvas`, `tooltip`, `progress`, `carousel`, etc.
- **Modals:** ALWAYS reuse `src/components/common/BsModal.jsx` (native Bootstrap Modal). Never render manual `modal d-block` (enforced by ESLint).
- **SCSS tokens:** Single source of truth in `src/styles/variables.scss` (imported before Bootstrap in `src/styles/main.scss` to feed `with (...)`). Never duplicate hex/radius values across layers.
- **No phantom/Tailwind classes:** Bootstrap 5.3.3 does NOT include `pointer-events-none` (use `pe-none`), `left-0` (`start-0`), `text-opacity-90` (`75`), `opacity-15` (`25`), `shadow-xs` (`shadow-sm`), or `rounded-md-*`. Run `rtk npm run check:css` when adding classes.
- Every new CSS rule or component must be justified: which existing component/Bootstrap utility was checked and why it was not enough.

***

## Repository Structure for AI Agents

```
.
├── .agents/                  # AI agent definitions and resources
│   ├── docs/                 # Reference documentation for agents
│   ├── skills/               # Reusable skill modules agents can invoke
│   ├── workflows/            # Agent-specific workflow definitions
│   ├── cavecrew-builder.md   # Agent role: Builder
│   ├── cavecrew-investigator.md  # Agent role: Investigator
│   └── cavecrew-reviewer.md  # Agent role: Reviewer
│
└── .github/
    ├── ISSUE_TEMPLATE/       # Templates for GitHub Issues
    ├── workflows/            # GitHub Actions CI/CD workflows
    └── FUNDING.yml           # Funding/sponsorship configuration
```

> **Note:** The repo also contains `.eslintrc.cjs` (legacy) and `eslint.config.cjs` (flat config, active). The flat config is the one Vite/ESLint uses.

***

## Agent Roles (CaveCrew)

All agent personas are defined in `.agents/`. Each agent has a specific role and **must not** act outside its scope.

### 🔨 Builder — `.agents/cavecrew-builder.md`

- Responsible for **writing, generating, and modifying code**.
- Reads skills from `.agents/skills/` before implementing any feature.
- Follows project workflows defined in `.agents/workflows/`.
- Must check `.agents/docs/` for architectural decisions before coding.

### 🔍 Investigator — `.agents/cavecrew-investigator.md`

- Responsible for **research, analysis, and information gathering**.
- Reads `.agents/docs/` as primary source of truth.
- Reports findings in structured Markdown format.
- Does **not** modify code — only produces reports or recommendations.

### 🔎 Reviewer — `.agents/cavecrew-reviewer.md`

- Responsible for **code review, quality assurance, and validation**.
- Uses `.github/ISSUE_TEMPLATE/` to report issues found during review.
- Triggers or references `.github/workflows/` for CI validation.
- Must flag any deviation from standards defined in `.agents/docs/`.

***

## Technology Stack

Agents must assume this repository may use a modern full-stack web development stack and should detect the actual implementation before making changes.

### Backend

- PHP applications, especially Laravel-based architectures (`back-ileben`).
- **API Environments:**
  - **Producción:** `https://admin.ileben.cl/` (Base API: `https://admin.ileben.cl/api/v1`)
  - **Desarrollo:** `https://dev.ileben.cl/` (Base API: `https://dev.ileben.cl/api/v1`)
- WordPress and WooCommerce implementations when the project is CMS-driven.
- REST API, webhook, and third-party service integrations.

### Frontend

- JavaScript applications with Vite-based builds.
- React for interactive UI components or SPA sections.
- jQuery in legacy or mixed environments.
- SCSS, Bootstrap, and Font Awesome for styling and UI composition.
- Redux Toolkit must be the default state management approach in React-based applications.
- Graphify must be used as the standard graph, relationship, or visualization layer when the project requires graph-oriented structures or flows.

### Infrastructure and Tooling

- GitHub for version control and collaboration.
- GitHub Actions in `.github/workflows/` for CI/CD automation.
- Command-line workflows, Bash-friendly operations, and environment-aware automation.

### Agent Guidance by Stack

- If Laravel is detected, prefer Laravel conventions, service classes, validation layers, migrations, queues, and config-driven development.
- If WordPress is detected, prefer hooks, template hierarchy, plugin/theme separation, and WordPress coding standards.
- If React or Vite is detected, preserve the current component structure, build scripts, and asset pipeline.
- In React projects, always prefer Redux Toolkit (RTK) for global state, slices, async flows, and store structure unless the task explicitly requires another solution.
- If graph, node-based, relationship, or visual data flow features are required, always prefer Graphify as the first-choice library or pattern unless the repository already standardizes a different tool.
- If jQuery is present, do not remove it unless the task explicitly includes refactoring.
- If Bootstrap is present, reuse its utility and component system before adding custom UI patterns.

***

## Skills

Reusable skill modules are located in `.agents/skills/`.

- Before implementing any feature, the **Builder** agent **must** check if a relevant skill exists.
- Skills are composable — multiple skills can be combined in a single workflow.
- To add a new skill, create a `.md` file in `.agents/skills/` following the existing naming convention.

***

## Workflows

### Agent Workflows — `.agents/workflows/`

These define step-by-step processes agents should follow for common tasks (e.g., feature development, bug fixing, code review). Always prefer an existing workflow over improvising a process.

### GitHub Actions — `.github/workflows/`

These are automated CI/CD pipelines. Agents **must not modify** these files unless explicitly instructed. Agents can **read** them to understand what validations run on PRs and commits.

***

## GitHub Issue Templates — `.github/ISSUE_TEMPLATE/`

When an agent needs to report a bug, request a feature, or log a finding:

1. Use the appropriate template from `.github/ISSUE_TEMPLATE/`.
2. Fill all required fields — do not submit incomplete issues.
3. Link the issue to the relevant workflow or skill if applicable.

***

## Operating Rules for All Agents

1. **Read before acting** — always consult `.agents/docs/` and the relevant agent `.md` file before starting a task.
2. **Detect the stack first** — inspect the codebase before assuming Laravel, WordPress, React, or another framework.
3. **Use existing skills** — never reinvent logic that already exists in `.agents/skills/`.
4. **Follow workflows** — use `.agents/workflows/` as the execution guide for tasks.
5. **Respect role boundaries** — Builder builds, Investigator researches, Reviewer reviews.
6. **Do not modify CI/CD** — `.github/workflows/` are protected; propose changes via PR only.
7. **Document everything** — any new skill, workflow, or agent role must have its own `.md` file.
8. **Use issue templates** — when logging findings or bugs, always use `.github/ISSUE_TEMPLATE/`.
9. **Preserve project conventions** — match the existing architecture, naming, style, and dependency choices unless instructed otherwise.
10. **Use RTK by default** — in React applications, global state and async data flows must default to Redux Toolkit unless the repository explicitly uses another standard.
11. **Use Graphify by default** — in graph-based or relationship-driven interfaces, Graphify is the preferred solution unless an existing project dependency already defines another tool.
12. **Use tgrep for searching** — `tgrep` is the preferred search CLI across the codebase; use it proactively before modifying code.
13. **Strict real estate geography** — NEVER invent, assume, or hallucinate project locations. Inmobiliaria Leben operates ONLY in **el sur de Chile y Santiago**. Derivation of specific projects and communes must come 100% from live DB/API data.

***

## MCP Server — WordPress Leben (Remote API)

The remote WordPress Leben MCP endpoint is configured and active for inspecting posts, pages, custom meta, terms, media assets, and executing AI tools:

- **Endpoint:** `https://ileben.cl/wp-json/mcp/v1/http` (or `WP_MCP_URL` in `.env.local`)
- **Protocol:** JSON-RPC 2.0 via `POST`
- **Auth:** `Bearer <WP_MCP_TOKEN>` (configured in `.env.local`, never commit plaintext tokens)
- **Required Headers:**
  - `Authorization: Bearer <WP_MCP_TOKEN>`
  - `Content-Type: application/json`
  - `Accept: application/json, text/event-stream`
  - `User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64)` *(mandatory to bypass Cloudflare Turnstile)*

### Available Tools

- **Content:** `wp_get_posts`, `wp_get_post_snapshot`, `wp_get_post_meta`, `wp_update_post_meta`, `wp_delete_post_meta`
- **Taxonomies:** `wp_get_taxonomies`, `wp_get_terms`, `wp_create_term`, `wp_update_term`, `wp_delete_term`, `wp_get_post_terms`, `wp_add_post_terms`
- **Media:** `wp_get_media`, `wp_upload_media`, `wp_upload_request`, `wp_update_media`, `wp_delete_media`, `wp_set_featured_image`
- **AI Tools:** `mwai_vision`, `mwai_image`

### Quick Invocation Example

```bash
# Load token from .env.local or environment
export WP_MCP_TOKEN="$(grep WP_MCP_TOKEN .env.local | cut -d '=' -f2)"

curl -s -X POST \
  -H "Authorization: Bearer $WP_MCP_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64)" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"wp_get_posts","arguments":{"post_type":"page","numberposts":5}}}' \
  "https://ileben.cl/wp-json/mcp/v1/http"
```

***

## Quick Reference

| Resource | Location | Purpose |
| ---------- | ---------- | --------- |
| Agent roles | `.agents/cavecrew-*.md` | Role definitions and instructions |
| Reusable skills | `.agents/skills/` | Modular capabilities for agents |
| Agent workflows | `.agents/workflows/` | Step-by-step task processes |
| Documentation | `.agents/docs/` | Architecture, decisions, references |
| Code search | CLI (`tgrep`) | Fast indexed codebase search (ripgrep-compatible) |
| CI/CD pipelines | `.github/workflows/` | Automated testing and deployment |
| Issue templates | `.github/ISSUE_TEMPLATE/` | Structured bug/feature reporting |
| Remote MCP | `https://ileben.cl/wp-json/mcp/v1/http` | WordPress live data, content & media |
| API Producción | `https://admin.ileben.cl/api/v1` | Backend Laravel producción |
| API Desarrollo | `https://dev.ileben.cl/api/v1` | Backend Laravel desarrollo/staging |

***

*Last updated: 2026-09-14*
