import { spawn } from 'node:child_process';
import path from 'node:path';

const isWin = process.platform === 'win32';
const npxCmd = isWin ? 'npx.cmd' : 'npx';

function startProcess(name, args, color) {
  const child = spawn(npxCmd, args, {
    stdio: 'pipe',
    shell: isWin,
    env: { ...process.env },
  });

  const prefix = `\x1b[${color}m[${name}]\x1b[0m `;
  child.stdout.on('data', (chunk) => {
    for (const line of chunk.toString().split(/\r?\n/)) {
      if (line.trim()) console.log(prefix + line);
    }
  });
  child.stderr.on('data', (chunk) => {
    for (const line of chunk.toString().split(/\r?\n/)) {
      if (line.trim()) console.error(prefix + line);
    }
  });
  child.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      console.error(`${prefix}exited with code ${code}`);
    }
  });
  return child;
}

console.log('Starting NEXTPATH full-stack development environment...');
const server = startProcess('server', ['tsx', 'watch', path.join('server', 'index.ts')], '36');
const client = startProcess('vite', ['vite'], '35');

function shutdown() {
  server.kill();
  client.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
