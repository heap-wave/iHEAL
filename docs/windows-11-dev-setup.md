# iHEAL — Windows 11 Development Setup

This guide covers running iHEAL locally on Windows 11 with PowerShell. No external services or API keys are required: the app seeds content and providers from `src/lib/data.ts` and persists admin changes to a local SQLite database at `data/iheal.db`.

## Quick setup script

`scripts/setup-windows.ps1` automates the steps below (checks Git and Node.js, sets `core.autocrlf=input`, creates `.env` from `.env.example`, and runs `npm ci`). It is safe to re-run and never overwrites existing `.env` files.

From an existing clone:

```powershell
cd iHEAL
powershell -ExecutionPolicy Bypass -File .\scripts\setup-windows.ps1
```

On a fresh Windows 11 machine (also installs missing Git/Node via winget with `-InstallTools`):

```powershell
Invoke-WebRequest -Uri https://raw.githubusercontent.com/heap-wave/iHEAL/main/scripts/setup-windows.ps1 -OutFile setup-windows.ps1
powershell -ExecutionPolicy Bypass -File .\setup-windows.ps1 -InstallTools -Directory C:\dev\iHEAL
```

Available switches: `-InstallTools`, `-Directory <path>`, `-WithPlaywright`, `-WithCloudflare`, `-SkipNpmCi`, `-StartDev`.

The rest of this document explains each step manually, which is useful if you want to control every part of the setup.

## 1. Prerequisites

Install 64-bit tools:

- **Node.js 24 LTS** (recommended) from [nodejs.org](https://nodejs.org/). `node:sqlite` is built in and stable. Node.js 22.13+ also works (with an experimental SQLite warning); Node.js 20 lacks `node:sqlite`, so the app falls back to sample data with local-only admin saves.
- **Git for Windows**
- **Visual Studio Code** (optional), with the Tailwind CSS IntelliSense extension

Verify in PowerShell:

```powershell
node -v    # v24.x
npm -v
git --version
```

## 2. Clone with clean line endings

```powershell
git config --global core.autocrlf input
git clone https://github.com/heap-wave/iHEAL.git
cd iHEAL
```

If you hit long-path errors during install or build, enable long paths with `git config --system core.longpaths true` and turn on *Enable Win32 long paths* in **System Properties → Advanced → System Settings**.

## 3. Environment file

```powershell
Copy-Item .env.example .env
```

The default `.env.example` is sufficient for local development. `NEXT_PUBLIC_SITE_URL` is set to `http://localhost:3200` and used for origin checks/CORS allowlisting.

The local SQLite database is created automatically on the first server request. Avoid cloning into a OneDrive/Dropbox-synced folder, because SQLite WAL files (`-wal`, `-shm`) do not work reliably with cloud sync. To relocate the database, set `IHEAL_DB_PATH=data\my-iheal.db` (use a relative path).

Optional Supabase variables (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) are not required for local SQLite mode; never expose the service role key to client code or commit real keys.

## 4. Install and run

```powershell
npm ci
npm run dev
```

Open **http://localhost:3200**.

Demo accounts (both portals require the security answer at every login):

| Portal | Username | Password | Security answer |
| --- | --- | --- | --- |
| Public | `fatmata` | `Fatmata@2026` | `mercy` |
| Admin | `admin` | `Admin@2026` | `kabala` |

If port 3200 is already in use, start on another port and update the origin allowlist:

```powershell
npx next dev -p 3201
```

Set `NEXT_PUBLIC_SITE_URL=http://localhost:3201` in `.env` so origin checks still pass.

## 5. Verify the setup

```powershell
npm run typecheck
npm run build
npm start
npx playwright install          # do NOT add --with-deps on Windows
npx playwright test
```

To reset local data: stop the dev server, delete `data\iheal.db` (and any `-wal`/`-shm` files), then restart. The schema and seed rows are recreated automatically.

## 6. Optional: Cloudflare Workers preview and deploy

```powershell
Copy-Item .dev.vars.example .dev.vars
npm run build:cloudflare
npm run preview:cloudflare
npx wrangler login
npm run deploy:cloudflare
```

Expect a Windows Firewall prompt for `node.exe` / `workerd`. Wrangler configuration is in `wrangler.jsonc`; the generated adapter output lives in `.open-next/` and is ignored by Git.

On Cloudflare Workers, `node:sqlite` is unavailable: public pages fall back to seeded samples and admin save endpoints return `503` (the admin UI keeps the change on that device and shows a local-only notice).

## 7. Windows-specific gotchas

- **PowerShell blocks `npm` scripts:** run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- **Supabase CLI** (only needed for a future hosted backend) requires Docker Desktop with the WSL2 backend; it is not needed for local development.
- **WSL2 alternative:** if native Windows tooling causes issues, install WSL2 with Ubuntu, keep the repository inside the Linux filesystem (for example `~/iHEAL`, not `/mnt/c/...`), install Node.js 24 there, and follow the same `npm` commands.
