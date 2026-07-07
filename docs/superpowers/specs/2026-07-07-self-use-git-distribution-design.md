# Self-Use Git Distribution Design

## Goal

Turn the existing Chrome input translation extension into a small self-use Git project that can be backed up on GitHub and reinstalled on another device without hunting for local files.

## Decision

Use GitHub as the source backup and GitHub Releases as the handoff point for installable zip files.

Chrome does not install unpacked personal extensions directly from a Git URL. For self-use, the practical flow is:

1. Download the latest release zip from GitHub.
2. Unzip it.
3. Open `chrome://extensions/`.
4. Enable Developer Mode.
5. Load the unzipped extension folder.

## Project Shape

- `extension/`: Chrome extension source, including `manifest.json`, scripts, styles, and options page.
- `scripts/package-extension.sh`: Builds a release zip with `manifest.json` at the zip root.
- `dist/`: Generated release packages, ignored by Git.
- `docs/`: Local usage and maintenance notes.
- `README.md`: Main setup guide for this repo and new-device installation.

## Behavior Scope

Keep the existing extension behavior:

- Detect text input fields, textareas, and contenteditable areas.
- Show a small translate button when the current field has text.
- Send text to an OpenAI-compatible `/chat/completions` endpoint.
- Replace the current field content with the translated result.
- Keep API configuration in Chrome extension storage, not in Git.

## Small Optimization

Make the setup page and docs friendlier for self-use:

- Remove the old hard-coded local Windows path.
- Clarify that the API key is configured after installation.
- Add packaging instructions.
- Keep generated zips and local secrets out of Git.

## Validation

- Run syntax checks for extension JavaScript files.
- Run the package script and verify the zip contains the expected extension files at the top level.
- Confirm Git status only contains intentional project files.
