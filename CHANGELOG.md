# Change Log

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
