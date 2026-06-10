'use strict';
import { spawn } from 'child_process';
import * as path from 'path';
import * as fs from 'fs';
import * as vscode from 'vscode';

type LaunchSpec = { cmd: string; args: string[] };
type LaunchOptions = { dirPath: string; runCommand?: string };

function resolveDirectory(target: vscode.Uri | undefined): string | undefined {
  if (target?.fsPath) {
    try {
      const stats = fs.statSync(target.fsPath);
      return stats.isFile() ? path.dirname(target.fsPath) : target.fsPath;
    } catch {
      // fall through
    }
  }
  const folder = vscode.workspace.workspaceFolders?.[0];
  if (folder) {
    return folder.uri.fsPath;
  }
  const active = vscode.window.activeTextEditor?.document.uri.fsPath;
  if (active) {
    return path.dirname(active);
  }
  return undefined;
}

function buildRunArgs(runCommand: string): string[] {
  // Run through a login shell so the user's PATH (and tools like `claude`)
  // resolve correctly when Ghostty execs the command directly.
  const shell = process.env.SHELL && process.env.SHELL.trim() !== '' ? process.env.SHELL : '/bin/bash';
  // Keep the shell alive after the command exits so the window stays open.
  const wrapped = `${runCommand}; exec ${shell} -l`;
  return ['-e', shell, '-lc', wrapped];
}

function getLaunchSpec(options: LaunchOptions): LaunchSpec {
  const config = vscode.workspace.getConfiguration('openGhostty');
  const customPath = config.get<string>('executablePath')?.trim();
  const extraArgs = config.get<string[]>('extraArgs') ?? [];
  const runArgs = options.runCommand ? buildRunArgs(options.runCommand) : [];

  if (process.platform === 'darwin') {
    const ghosttyArgs = [`--working-directory=${options.dirPath}`, ...extraArgs, ...runArgs];
    if (runArgs.length > 0 || extraArgs.length > 0) {
      return { cmd: 'open', args: ['-na', 'Ghostty', '--args', ...ghosttyArgs] };
    }
    return { cmd: 'open', args: ['-a', 'Ghostty', options.dirPath] };
  }

  // Linux / other unix-like systems: use Ghostty's --working-directory flag.
  const wd = `--working-directory=${options.dirPath}`;
  const args = [wd, ...extraArgs, ...runArgs];
  const cmd = customPath || 'ghostty';
  return { cmd, args };
}

function spawnDetached(spec: LaunchSpec): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(spec.cmd, spec.args, {
      detached: true,
      stdio: 'ignore'
    });
    child.once('error', reject);
    // Brief wait so ENOENT surfaces before we resolve.
    setTimeout(() => {
      child.unref();
      resolve();
    }, 50);
  });
}

async function launchGhostty(options: LaunchOptions): Promise<void> {
  const primary = getLaunchSpec(options);
  try {
    await spawnDetached(primary);
    return;
  } catch (err) {
    if (process.platform !== 'linux') {
      throw err;
    }
  }

  // Linux fallback: Flatpak install of Ghostty.
  const flatpakArgs = ['run', 'com.mitchellh.ghostty', `--working-directory=${options.dirPath}`];
  if (options.runCommand) {
    flatpakArgs.push(...buildRunArgs(options.runCommand));
  }
  await spawnDetached({ cmd: 'flatpak', args: flatpakArgs });
}

async function runOpenGhostty(uri: vscode.Uri | undefined, runCommand?: string): Promise<void> {
  const dirPath = resolveDirectory(uri);
  if (!dirPath) {
    vscode.window.showErrorMessage('Open Ghostty: no folder or file context to open.');
    return;
  }

  try {
    await launchGhostty({ dirPath, runCommand });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const hint =
      process.platform === 'linux'
        ? ' Make sure `ghostty` is on your PATH, install the Flatpak (com.mitchellh.ghostty), or set "openGhostty.executablePath".'
        : '';
    vscode.window.showErrorMessage(`Failed to launch Ghostty: ${message}.${hint}`);
  }
}

export function activate(context: vscode.ExtensionContext) {
  const openGhostty = vscode.commands.registerCommand('extension.openGhostty', (uri?: vscode.Uri) => runOpenGhostty(uri));

  const openClaudeCode = vscode.commands.registerCommand('extension.openGhosttyClaudeCode', (uri?: vscode.Uri) => {
    const config = vscode.workspace.getConfiguration('openGhostty');
    const claudeCommand = config.get<string>('claudeCodeCommand')?.trim() || 'claude';
    return runOpenGhostty(uri, claudeCommand);
  });

  const openCodex = vscode.commands.registerCommand('extension.openGhosttyCodex', (uri?: vscode.Uri) => {
    const config = vscode.workspace.getConfiguration('openGhostty');
    const codexCommand = config.get<string>('codexCommand')?.trim() || 'codex';
    return runOpenGhostty(uri, codexCommand);
  });

  context.subscriptions.push(openGhostty, openClaudeCode, openCodex);
}

export function deactivate() {}
