# Self-Use Git Distribution Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan one task at a time. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Package the existing Chrome input translation extension as a self-use GitHub-friendly project.

**Architecture:** Keep the browser extension as static Manifest V3 files under `extension/`. Add repo-level docs and a release packaging script that outputs a zip with the extension files at the archive root.

**Tech Stack:** Chrome Manifest V3, plain JavaScript, shell packaging, GitHub Releases.

---

### Task 1: Import Extension Source

**Files:**
- Create: `extension/background.js`
- Create: `extension/content.css`
- Create: `extension/content.js`
- Create: `extension/manifest.json`
- Create: `extension/options.css`
- Create: `extension/options.html`
- Create: `extension/options.js`
- Create: `extension/README.md`

- [x] Extract the uploaded `teset.zip` archive.
- [x] Move the extracted `teset/` folder to `extension/`.
- [x] Confirm `extension/manifest.json` exists.

### Task 2: Add Repo Packaging

**Files:**
- Create: `.gitignore`
- Create: `scripts/package-extension.sh`

- [x] Ignore generated packages and macOS local files.
- [x] Add a package script that zips the contents of `extension/` into `dist/ai-input-translator-v<version>.zip`.
- [x] Read the version from `extension/manifest.json`.

### Task 3: Refresh Documentation

**Files:**
- Create: `README.md`
- Create: `docs/USAGE.md`
- Modify: `extension/README.md`

- [x] Explain the self-use GitHub flow.
- [x] Document new-device installation from a release zip.
- [x] Explain local development loading from `extension/`.
- [x] Note that API keys are stored in Chrome extension storage and should not be committed.

### Task 4: Validate

**Files:**
- Verify: `extension/background.js`
- Verify: `extension/content.js`
- Verify: `extension/options.js`
- Verify: `scripts/package-extension.sh`

- [x] Run JavaScript syntax checks.
- [x] Run the package script.
- [x] Inspect the generated zip file list.
- [x] Review Git status for intentional files only.
