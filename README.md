# Open with Ghostty (Linux)

A VS Code extension that opens the current folder, workspace, or selected file's directory in [Ghostty](https://ghostty.org). Forked from [`cyhndaugust/vscode-open-ghostty`](https://github.com/cyhndaugust/vscode-open-ghostty) and rewritten so it actually works on Linux (Ubuntu, Fedora, Arch, …).

## Features

- Right-click any file or folder in the Explorer → **Open in Ghostty** or **Open in Claude Code**
- Right-click in the editor or editor tab → same two commands
- **Open in Claude Code** launches Ghostty in the target folder and runs the `claude` CLI ([Claude Code](https://docs.claude.com/en/docs/claude-code/overview)) automatically. The exact command is configurable.
- Falls back to the workspace folder, then the active file's folder, when no URI is supplied (e.g. when invoked from the Command Palette)
- Spawns Ghostty detached, so closing VS Code does not kill the terminal
- Run-on-launch commands go through a login shell (`$SHELL -lc`), so tools installed via `npm`/`asdf`/`mise`/`brew` resolve correctly, and the shell re-execs after the command exits so the window stays open
- Works with both native (`ghostty` on `PATH`) and Flatpak (`com.mitchellh.ghostty`) installs on Linux
- Still works on macOS via `open -a Ghostty`

## Requirements

You need Ghostty installed and reachable through one of:

1. The `ghostty` binary on your `$PATH` (typical native install).
2. The Flatpak `com.mitchellh.ghostty` (used as a fallback automatically).
3. A custom path set via the `openGhostty.executablePath` setting.

### Quick install on Ubuntu

The most reliable native install on Ubuntu today is the community Snap or a Flatpak from Flathub:

```bash
# Flatpak (recommended, sandboxed)
flatpak install flathub com.mitchellh.ghostty

# or build/install from source: https://ghostty.org/docs/install/build
```

Verify it works from a terminal:

```bash
ghostty --working-directory=$HOME
# or, for Flatpak
flatpak run com.mitchellh.ghostty --working-directory=$HOME
```

## Settings

| Setting | Default | Description |
| --- | --- | --- |
| `openGhostty.executablePath` | `""` | Absolute path to the Ghostty executable. Leave empty to use `ghostty` from `PATH`. |
| `openGhostty.extraArgs` | `[]` | Extra CLI flags passed after `--working-directory`. |
| `openGhostty.claudeCodeCommand` | `"claude"` | Command Ghostty runs when you invoke **Open in Claude Code**. Arguments are allowed (e.g. `claude --resume`). |

Example (`settings.json`):

```jsonc
{
  "openGhostty.executablePath": "/usr/bin/ghostty",
  "openGhostty.extraArgs": ["--class=com.mitchellh.ghostty.vscode"],
  "openGhostty.claudeCodeCommand": "claude --resume"
}
```

## How it launches Ghostty

| Platform | Command |
| --- | --- |
| Linux | `ghostty --working-directory=<dir>` (falls back to `flatpak run com.mitchellh.ghostty …`) |
| macOS | `open -a Ghostty <dir>` |

When you use **Open in Claude Code**, the launch command additionally appends `-e $SHELL -lc "<claudeCodeCommand>; exec $SHELL -l"`, so the configured CLI runs in a login shell and the window stays open after it exits.

The child process is spawned detached with `stdio: 'ignore'` and `unref()`'d, so the terminal stays alive after VS Code exits.

## Build from source

```bash
git clone https://github.com/cyhndaugust/vscode-open-ghostty
cd vscode-open-ghostty
npm install
npm run package        # produces dist/extension.js
npx vsce package       # produces a .vsix you can install via "Extensions: Install from VSIX..."
```

To iterate, open the folder in VS Code and press `F5` to launch the Extension Development Host.

## Credits

This extension is a Linux-focused fork of:

- [`cyhndaugust/vscode-open-ghostty`](https://github.com/cyhndaugust/vscode-open-ghostty) — the original repository.
- Originally published on the VS Code Marketplace by **im7daniel** as *Open with Ghostty*.

All credit for the original idea and the macOS implementation goes to the upstream authors. This fork rewrites the Linux code path and adds configuration options.

## License

MIT

