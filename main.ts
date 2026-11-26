import {
  cpSync as copyTree,
  existsSync as pathExists,
  mkdirSync as makeDirectory,
  writeFileSync as saveFile,
} from 'node:fs';
import { join as joinPath } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// STORM BREAK is the Black Reef flight run: the playable files and its visual record travel together.
const projectRoot = fileURLToPath(new URL('.', import.meta.url));
const destinationRoot = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function prepareDestination(): void {
  makeDirectory(destinationRoot, { recursive: true });
  makeDirectory(joinPath(destinationRoot, 'screenshots'), { recursive: true });
}

function exportGameAssets(): void {
  // Keep the aircraft route and optional screenshot evidence beside the generated dossier.
  copyTree(joinPath(projectRoot, 'game'), joinPath(destinationRoot, 'game'), { recursive: true });
  const sourceScreenshots = joinPath(projectRoot, 'screenshots');
  if (pathExists(sourceScreenshots)) {
    copyTree(sourceScreenshots, joinPath(destinationRoot, 'screenshots'), { recursive: true });
  }
}

function createDossier(): void {
  // These limits are the contract used to describe the submitted game bundle.
  const dossier = buildDossier(destinationRoot, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  saveFile(joinPath(destinationRoot, 'dossier.json'), dossier);
}

function assembleBundle(): void {
  prepareDestination();
  exportGameAssets();
  createDossier();
}

assembleBundle();
