// PostToolUse hook: run Prettier on TypeScript files Claude just wrote/edited under api/src,
// api/test, or frontend/ (excluding the read-only react_app_to_migrate/ reference copy).
// Never blocks the tool call: any failure is swallowed (exit 0).
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

let raw = '';
for await (const chunk of process.stdin) raw += chunk;

try {
  const payload = JSON.parse(raw);
  const filePath = payload?.tool_input?.file_path;
  if (typeof filePath !== 'string') process.exit(0);

  const normalized = filePath.replaceAll('\\', '/');

  let subDir;
  if (/\/api\/(src|test)\/.+\.ts$/.test(normalized)) {
    subDir = 'api';
  } else if (/\/frontend\/(?!react_app_to_migrate\/).+\.tsx?$/.test(normalized)) {
    subDir = 'frontend';
  } else {
    process.exit(0);
  }

  const projectDir = resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd(), subDir);
  const prettier = resolve(projectDir, 'node_modules/prettier/bin/prettier.cjs');
  if (!existsSync(prettier) || !existsSync(filePath)) process.exit(0);

  spawnSync(process.execPath, [prettier, '--write', filePath], { cwd: projectDir, stdio: 'ignore' });
} catch {
  // Formatting is best-effort.
}
process.exit(0);
