'use strict';
import { spawn } from 'child_process';
import * as path from 'path';
import * as fs from 'fs';
import * as vscode from 'vscode';

type LaunchSpec = { cmd: string; args: string[] };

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

function getLaunchSpec(dirPath: string): LaunchSpec {
  const config = vscode.workspace.getConfiguration('openGhostty');
  const customPath = config.get<string>('executablePath')?.trim();
  const extraArgs = config.get<string[]>('extraArgs') ?? [];

  if (process.platform === 'darwin') {
    return { cmd: 'open', args: ['-a', 'Ghostty', dirPath] };
  }

  // Linux / other unix-like systems: use Ghostty's --working-directory flag.
  const wd = `--working-directory=${dirPath}`;
  if (customPath) {
    return { cmd: customPath, args: [wd, ...extraArgs] };
  }
  return { cmd: 'ghostty', args: [wd, ...extraArgs] };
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

async function launchGhostty(dirPath: string): Promise<void> {
  const primary = getLaunchSpec(dirPath);
  try {
    await spawnDetached(primary);
    return;
  } catch (err) {
    if (process.platform !== 'linux') {
      throw err;
    }
  }

  // Linux fallback: Flatpak install of Ghostty.
  const flatpak: LaunchSpec = {
    cmd: 'flatpak',
    args: ['run', 'com.mitchellh.ghostty', `--working-directory=${dirPath}`]
  };
  await spawnDetached(flatpak);
}

export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand('extension.openGhostty', async (uri?: vscode.Uri) => {
    const dirPath = resolveDirectory(uri);
    if (!dirPath) {
      vscode.window.showErrorMessage('Open Ghostty: no folder or file context to open.');
      return;
    }

    try {
      await launchGhostty(dirPath);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const hint =
        process.platform === 'linux'
          ? ' Make sure `ghostty` is on your PATH, install the Flatpak (com.mitchellh.ghostty), or set "openGhostty.executablePath".'
          : '';
      vscode.window.showErrorMessage(`Failed to launch Ghostty: ${message}.${hint}`);
    }
  });

  context.subscriptions.push(disposable);
}

export function deactivate() {}
