/**
 * RAXOS — Instalador. Copia o payload (template/) para o projeto do usuário.
 * Zero dependências: usa apenas o módulo `fs`/`path` do Node.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const { colors, status } = require('./colors');

const TEMPLATE_DIR = path.join(__dirname, '..', 'template');
const PKG = require('../package.json');

// Componentes que vão para o projeto do usuário, na raiz do projeto.
const COMPONENTS = ['.claude', '.raxos-core'];

/**
 * Copia recursivamente `src` para `dest`.
 * @returns {{copied:number, skipped:number, dirs:number}}
 */
function copyRecursive(src, dest, opts, acc) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
      acc.dirs++;
    }
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry), opts, acc);
    }
  } else {
    if (fs.existsSync(dest) && !opts.force) {
      acc.skipped++;
      return acc;
    }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
    acc.copied++;
  }
  return acc;
}

/**
 * Instala o RAXOS no diretório alvo.
 * @param {object} opts
 * @param {string} [opts.targetDir=process.cwd()]
 * @param {boolean} [opts.force=false]  sobrescreve arquivos existentes
 * @param {boolean} [opts.quiet=false]
 */
function install(opts = {}) {
  const targetDir = opts.targetDir || process.cwd();
  const force = !!opts.force;
  const log = opts.quiet ? () => {} : (m) => console.log(m);

  if (!fs.existsSync(TEMPLATE_DIR)) {
    throw new Error(`Payload do RAXOS não encontrado em ${TEMPLATE_DIR}. Instalação corrompida.`);
  }

  const totals = { copied: 0, skipped: 0, dirs: 0 };

  for (const comp of COMPONENTS) {
    const src = path.join(TEMPLATE_DIR, comp);
    if (!fs.existsSync(src)) continue;
    const dest = path.join(targetDir, comp);
    const acc = { copied: 0, skipped: 0, dirs: 0 };
    copyRecursive(src, dest, { force }, acc);
    totals.copied += acc.copied;
    totals.skipped += acc.skipped;
    totals.dirs += acc.dirs;
    log(
      status.ok(
        `${colors.cream(comp)} ${colors.dim(`(${acc.copied} arquivos${acc.skipped ? `, ${acc.skipped} preservados` : ''})`)}`
      )
    );
  }

  // Marcador de versão.
  const markerDir = path.join(targetDir, '.raxos');
  fs.mkdirSync(markerDir, { recursive: true });
  const versionInfo = {
    name: 'raxos',
    version: PKG.version,
    installedAt: new Date().toISOString(),
    mode: force ? 'force' : 'merge',
    components: COMPONENTS,
  };
  fs.writeFileSync(
    path.join(markerDir, 'version.json'),
    JSON.stringify(versionInfo, null, 2) + '\n'
  );

  return totals;
}

/** Lê info da instalação local, se existir. */
function readLocalVersion(targetDir = process.cwd()) {
  const p = path.join(targetDir, '.raxos', 'version.json');
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

module.exports = { install, readLocalVersion, COMPONENTS, TEMPLATE_DIR };
