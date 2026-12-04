# Development tools (MCP servers, plugins, skills)

These are **development tools only**. Nothing here is imported by `src/modules/muse-ai/`, bundled
in the build, or needed to run, test or integrate the guide. The production dependencies remain
`react`, `react-dom`, `minisearch` and, loaded only on request, `@huggingface/transformers`.

Status on 4 December 2026: the configuration below is **declared in the repository but was not
loaded or exercised**. The redesign was done from a cloud session in which the `claude` command
line can only run `claude -p`, so `claude mcp add`, `claude plugin install`, `/mcp` and `/plugin`
could not be run, and none of these MCP servers was connected. Checked again before the last
design pass: the session's tool list holds no shadcn, 21st, Magic UI, Chrome DevTools or
Playwright MCP tool, the only local MCP server announced by the desktop is Blender, and a
search of the connector directory returned no shadcn, 21st.dev, Magic UI, Chrome DevTools or
Playwright connector. No component discovery through an MCP server could therefore be run.
Section 4 says which tools were really used instead.

## 1. Environment found

| Item | Found |
|---|---|
| Project folder | `ia fst` (Windows 10/11, x64) |
| Git | repository initialised, branch `master`, **no commit yet**, no remote |
| `CLAUDE.md`, `.claude/`, `.mcp.json`, `components.json` | none before this change |
| Package manager | npm (`package-lock.json`) |
| Stack | React 19, TypeScript, Vite 8; scoped plain CSS (`styles/muse-ai.css`); no Tailwind, no component library |
| Browser tests | Playwright test runner (`tests/e2e/`), axe-core |
| `claude` CLI in the session | present, restricted to `claude -p` |

## 2. What is configured

### MCP servers — `.mcp.json` (project scope)

| Server | Command | Purpose | Authentication |
|---|---|---|---|
| `shadcn` | `npx -y shadcn@latest mcp` | browse accessible component patterns (dialogs, popovers, collapsibles) | none |
| `chrome-devtools` | `npx -y chrome-devtools-mcp@latest --isolated --no-usage-statistics` | inspect a running page: console, network, performance traces | none; needs a current Chrome and Node LTS |
| `playwright` | `npx -y @playwright/mcp@latest --isolated` | drive a browser interactively | none; Node 18+ |

Both browser servers are started with `--isolated`: a temporary profile, never your personal
browser session.

The file uses the Windows launcher (`"command": "cmd", "args": ["/c", "npx", …]`) because the
project lives on Windows. On macOS or Linux, replace each entry with
`"command": "npx", "args": ["-y", …]`.

### Plugins and skills — `.claude/settings.json` (project scope)

| Plugin | Marketplace | Purpose | Authentication |
|---|---|---|---|
| `frontend-design@claude-plugins-official` | Anthropic's official marketplace | creative direction, avoiding templated interfaces | none |
| `21st@21st` | `21st-dev/claude-code-plugin` (GitHub) | component search and UI skills; bundles the 21st MCP server | 21st account. Catalogue search is free; a free account retrieves 2 components a day; more is paid |
| `ui-ux-pro-max@ui-ux-pro-max-skill` | `nextlevelbuilder/ui-ux-pro-max-skill` (GitHub) | design-system and usability review | none known |

The two third-party plugins come from repositories that were **not reviewed** here. Claude Code
asks before trusting a folder's settings and before installing a marketplace: read what it shows
before accepting. Remove an entry from `enabledPlugins` to leave a plugin out.

Not configured, on purpose:

- **Magic UI registry** — it plugs into a `components.json` (shadcn/Tailwind). The project has
  neither, and adopting them only to copy effects would change the styling system; Magic UI's
  default look (gradients, glows, animated backgrounds) is also what the museum charter excludes.
- **Legacy 21st Magic MCP** — the 21st plugin already carries the same server.
- No API key is stored anywhere in the repository.

## 3. Finishing the setup on your machine

From the project folder, in a terminal where Claude Code is installed:

```bash
claude            # accept the workspace trust prompt: the three MCP servers and the plugins are proposed
```

Then, inside Claude Code: `/mcp` (each server should read "connected"), `/plugin` (installed
plugins), `/skills`. For 21st: `/plugin` → 21st → sign in when asked.

The equivalent manual commands, if you prefer not to rely on the committed settings:

```bash
claude mcp add shadcn --scope project -- cmd /c npx -y shadcn@latest mcp
claude mcp add chrome-devtools --scope project -- cmd /c npx -y chrome-devtools-mcp@latest --isolated
claude mcp add playwright --scope project -- cmd /c npx -y @playwright/mcp@latest --isolated
claude plugin install frontend-design@claude-plugins-official --scope project
claude plugin marketplace add 21st-dev/claude-code-plugin
claude plugin install 21st@21st --scope project
claude plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill
claude plugin install ui-ux-pro-max@ui-ux-pro-max-skill --scope project
```

## 4. Tools actually used for the redesign

| Need | Used | Not used |
|---|---|---|
| Design direction | Anthropic's frontend-design guidance (available in the session), applied within the museum charter | 21st.dev, UI/UX Pro Max, Magic UI, shadcn MCP — not loaded |
| Running and inspecting the application | headless Chrome 158 through Playwright's library: screenshots at 320–1440 px reviewed one by one | Chrome DevTools MCP, Playwright MCP — not loaded |
| Reproducible tests | Playwright test runner on the production builds (26 tests, including real network blocking), axe-core, Vitest (226 tests) | — |
| Measurements | file sizes of the build, Resource Timing and Cache Storage in the browser, Node timers for the benchmark | DevTools performance traces |
| Components | written for the module (plain React and scoped CSS); no component was imported from a registry | — |

No interaction through a browser MCP is counted as a test anywhere in this repository: every
figure in `docs/BENCHMARKS.md` comes from the automated suites.
