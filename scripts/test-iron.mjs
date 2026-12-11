import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
const root = new URL('..', import.meta.url);
const testPaths = ['integrations/iron/src','integrations/iron/shared'].flatMap(dir =>
  readdirSync(new URL(dir,root), { recursive:true })
    .filter(relative=>relative.endsWith('.test.ts')).map(relative=>resolve(dir,relative)));
execFileSync(process.execPath, ['--import','tsx','--test','--test-concurrency=2',
  'src/utils/workspaceRoutes.test.ts','src/shared/inspection/sceneInspection.test.ts',...testPaths], {cwd:root,stdio:'inherit'});
