# GEMINI.md - Al-Biruni Guru (Expo SDK 58 + React Native 0.88)

## Role and Scope
`albiruni-guru` (`com.albiruni.guru`) is the dedicated mobile application for Guru Utama and Guru Pendamping, communicating strictly with `albiruni-core` REST API v1 (`/api/v1/*`).

## Mandatory Work Rules (Hard Gates)
1. **International Senior Engineering Standards**: Always verify Expo SDK 58 APIs via **MCP Expo** (`search_documentation`, `read_documentation`) and **MCP Graphify** (`graphify-out/graph.json`) before writing code. Always install packages via `npx.cmd expo install <package>`.
2. **Modular Feature Architecture**: Keep Expo Router screens inside `src/app/` thin. Isolate feature logic, hooks, validation schemas, and UI components inside `src/features/{auth,attendance,daily-report,rapor,lesson-plan}` and `src/shared/{api,storage,ui}` without piling code into monolithic files.
3. **Absolute Zero Comments**: Do NOT write any code comments (`//`, `/* */`, `/** */`, `#`, or `{/* */}`) in any TypeScript, TSX, or config file. Use strict TypeScript (`zero any`) and descriptive symbol names.
4. **Zero Fabrication & Antislop Compliance**: Never invent endpoints or states. Every screen must implement real empty, loading, and error states (Antislop R-27), WCAG AA contrast (R-25), >= 44px tap targets (R-03), and zero em dashes (R-02).
5. **Test Runner Prohibition**: Do NOT run `jest`, `vitest`, `npm test`, or any automated test runner unless explicitly instructed by the user in chat.

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, or code comments work, read `C:/Users/pramu/.gemini/config/skills/antislop/SKILL.md` (core) and then the skill for the task:
- UI / visual: `C:/Users/pramu/.gemini/config/skills/antislop-ui/SKILL.md`
- Copy & text: `C:/Users/pramu/.gemini/config/skills/antislop-copywriting/SKILL.md`
- People: `C:/Users/pramu/.gemini/config/skills/antislop-human/SKILL.md`
- Mobile / responsive: `C:/Users/pramu/.gemini/config/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `C:/Users/pramu/.gemini/config/skills/antislop-code/SKILL.md` (Note: Project Rule 3 enforces a stricter complete ban on all comments).
Before starting UI work, confirm DESIGN.md direction and when antislop applies (during or after).
<!-- antislop:end -->
