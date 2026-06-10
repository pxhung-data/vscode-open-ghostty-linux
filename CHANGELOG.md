# Change Log

## [0.3.0] - 2026-06-10

### Added
- New command **Open in Codex** (`extension.openGhosttyCodex`), available in
  the Explorer, editor, and editor-tab context menus. Launches Ghostty in the
  target folder and runs the OpenAI Codex CLI automatically.
- New setting `openGhostty.codexCommand` (default `codex`) controls what
  Ghostty runs for the Codex command. Arguments are allowed
  (e.g. `codex --model o4-mini`).

## [0.2.0] - 2026-05-27

### Added
- New command **Open in Claude Code** (`extension.openGhosttyClaudeCode`),
  available in the Explorer, editor, editor-tab context menus, and the
  Command Palette. Launches Ghostty in the target folder and runs the
  Claude Code CLI automatically.
- New setting `openGhostty.claudeCodeCommand` (default `claude`) controls
  what Ghostty runs for the Claude Code command. Arguments are allowed
  (e.g. `claude --resume`).
- LICENSE file (MIT) with attribution to upstream authors.

### Changed
- Run-on-launch commands now go through a login shell
  (`$SHELL -lc "<command>; exec $SHELL -l"`), so CLIs installed via
  `npm`/`asdf`/`mise`/`brew` resolve correctly on PATH, and the shell
  re-execs after the command exits so the window stays open.
- `repository.url`, `bugs.url`, and `homepage` now point at this fork.

## [0.1.0] - 2026-05-08

Linux-first rewrite forked from `cyhndaugust/vscode-open-ghostty`.

### Added
- Native Linux launch via `ghostty --working-directory=<dir>`.
- Automatic Flatpak fallback (`flatpak run com.mitchellh.ghostty …`) when the
  `ghostty` binary is not on `PATH`.
- `openGhostty.executablePath` and `openGhostty.extraArgs` settings.
- Sensible directory resolution when no URI is supplied (workspace folder or
  active editor's folder), so the command works from the Command Palette.
- User-facing error toast with install hint when launch fails.

### Changed
- Replaced shell `exec` with `spawn` + detached child to handle paths with
  spaces and avoid shell injection, and so the terminal survives VS Code
  exiting.
- Renamed command title to `Open in Ghostty`.

### Removed
- The non-Linux fallback to `workbench.action.terminal.openNativeConsole`,
  which never opened Ghostty.
