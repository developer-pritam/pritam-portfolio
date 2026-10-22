import { execSync } from 'node:child_process';

function sh(cmd: string): string {
  try {
    return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
}

/** Build-time facts for the footer readout. Evaluated once per build. */
export const build = {
  rev: sh('git rev-parse --short HEAD') || 'dev',
  date: new Date().toISOString().slice(0, 10),
};
