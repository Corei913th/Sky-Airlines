// PostToolUse hook: run Prettier on TypeScript files Claude just wrote/edited under api/src or api/test.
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
  if (!/\/api\/(src|test)\/.+\.ts$/.test(normalized)) process.exit(0);

  const apiDir = resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd(), 'api');
  const prettier = resolve(apiDir, 'node_modules/prettier/bin/prettier.cjs');
  if (!existsSync(prettier) || !existsSync(filePath)) process.exit(0);

  spawnSync(process.execPath, [prettier, '--write', filePath], { cwd: apiDir, stdio: 'ignore' });
} catch {
  // Formatting is best-effort.
}
process.exit(0);
