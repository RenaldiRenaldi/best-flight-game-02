import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export function buildDossier(root: string, caps: { text_max_bytes: number }) {
  const game = join(root, 'game');
  const files: string[] = [];
  const walk = (dir: string, prefix = '') => {
    for (const name of readdirSync(dir).sort()) {
      const path = prefix ? `${prefix}/${name}` : name;
      if (statSync(join(dir, name)).isDirectory()) walk(join(dir, name), path);
      else files.push(path);
    }
  };
  walk(game);
  const sources = files.filter(path => /\.(html|js|mjs|css|json)$/i.test(path) && !path.split('/').includes('vendor'));
  const screenshots = readdirSync(join(root, 'screenshots')).sort().map(name => ({
    name,
    bytes: readFileSync(join(root, 'screenshots', name)).toString('base64'),
  }));
  const sourceText = sources.map(path => `\n## ${path}\n\n\`\`\`\n${readFileSync(join(game, path), 'utf8')}\n\`\`\`\n`).join('');
  return JSON.stringify({ schema: 'makefun/dossier/v1', screenshots, text: `## Game\n\nSource files: ${sources.length}\n\nTotals: ${files.length} files\n${sourceText}`.slice(0, caps.text_max_bytes) });
}
