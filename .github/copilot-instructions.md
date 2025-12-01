## Quick context

This repository currently contains three top-level folders:

- `CNTT-TracNghiem/` (contains `backend/`)
- `it-quiz-app/` (empty folder in workspace)
- `server/` (empty folder in workspace)

There are no `README.md` or `package.json` files at the repository root or inside the main folders at the time of this scan. An installer binary (`node-v24.11.0-x64.msi`) and some document artifacts are present in the workspace root.

If code or manifests are added to the empty folders, re-scan (search for `package.json`, `pyproject.toml`, `requirements.txt`, `README.md`) before making assumptions.

## What to do first (how an AI agent should start)

1. Reproduce the quick workspace scan:
   - List the repository root and the three top-level folders above.
   - Search recursively for `package.json`, `pyproject.toml`, and any `README.md` files.
   - If none exist, ask the human: “Where is the source code? Do you expect it in `CNTT-TracNghiem/backend`, `it-quiz-app`, or `server`?”

2. If you find a `package.json` (Node.js): prefer `npm install` then inspect `scripts` to learn the developer flows (e.g., `dev`, `start`, `test`). Use those exact scripts when running or suggesting commands.

3. If you find Python manifests (`pyproject.toml`, `requirements.txt`), prefer the declared venv/poetry/pip workflow.

## Big-picture guidance for this repo

- Treat this workspace as a multi-component project (likely separate frontend app `it-quiz-app`, backend under `CNTT-TracNghiem/backend`, and possibly an infra or API `server` folder). Don't merge components unless files clearly show a monorepo layout.
- There are currently no discoverable build/test scripts—always check for `package.json`/`pyproject.toml` before suggesting commands.

## Project-specific conventions (discoverable)

- Directory names are meaningful: reference `CNTT-TracNghiem/backend` when discussing backend changes.
- Because `it-quiz-app` and `server` are empty, avoid making changes inside them without confirmation. Instead, ask where the active code lives.

## Examples you can use here

- When referencing the backend: "Edit service entrypoints under `CNTT-TracNghiem/backend/`" (only if files exist there).
- When recommending Node commands: first check for `node`/`npm` via the presence of `package.json` and use the `scripts` section — do not assume `npm run dev` exists.

## Debugging and build suggestions (concrete, conditional)

- If `package.json` exists:
  - Run `npm ci` or `npm install` depending on presence of lockfile (`package-lock.json` / `pnpm-lock.yaml`). Use the repo's chosen package manager.
  - Use the `scripts` entries (e.g., `npm run build`, `npm run start`). Reference exact script names found in the file.
- If no manifests are present: ask the user to point to the code or to provide a sample `README.md` describing the intended startup flow.

## Communication rules for the AI agent

- Do not add or modify code in `it-quiz-app/` or `server/` without explicit confirmation — they are currently empty.
- When unsure about where source files live, ask: "Where should I look for the application code?" and provide 2 suggested paths: `CNTT-TracNghiem/backend` and `it-quiz-app`.
- If you create files, add a single-line `README.md` in the same folder explaining why the file was added.

## If you need permission or credentials

- This repository has no external integrations visible. If you need access to remote services (databases, APIs), ask for connection details and never hard-code secrets.

---
If any of the above is incorrect or you want the agent to assume a particular stack (Node, Python, etc.), tell me which stack and where the source code lives and I will update these instructions accordingly.
