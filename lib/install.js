/**
 * RAXOS — Instalador. Copia o payload (template/) para o projeto do usuário
 * (modo local) ou para a config global do Claude Code (modo global, padrão).
 * Zero dependências: usa apenas os módulos `fs`/`path`/`os` do Node.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');

const { colors, status } = require('./colors');

const TEMPLATE_DIR = path.join(__dirname, '..', 'template');
const PKG = require('../package.json');

// Extensões tratadas como texto (passam pela reescrita de caminhos no modo global).
const TEXT_EXT = new Set([
  '.md', '.mdc', '.js', '.cjs', '.mjs', '.json', '.yaml', '.yml',
  '.hbs', '.sh', '.txt', '.template', '.tmpl', '.cmd', '.ps1', '.py',
]);

/**
 * Reescreve caminhos relativos do framework para absolutos (uso no modo global),
 * para que os agentes encontrem o runtime a partir de QUALQUER diretório de projeto.
 */
function rewriteGlobalPaths(content, home) {
  return content
    .split('.raxos-core/').join(path.join(home, '.raxos-core') + '/')
    .split('.claude/').join(path.join(home, '.claude') + '/');
}

/**
 * Copia recursivamente `src` → `dest`.
 * @param {object} opts
 * @param {boolean} opts.force            sobrescreve arquivos existentes
 * @param {function} [opts.transform]     (conteúdo, relPath) → conteúdo (só p/ arquivos de texto)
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
    if (opts.transform && TEXT_EXT.has(path.extname(src).toLowerCase())) {
      const content = fs.readFileSync(src, 'utf8');
      fs.writeFileSync(dest, opts.transform(content));
      // preserva bit de execução de scripts
      try { fs.chmodSync(dest, fs.statSync(src).mode); } catch { /* noop */ }
    } else {
      fs.copyFileSync(src, dest);
    }
    acc.copied++;
  }
  return acc;
}

function writeMarker(dir, info) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'version.json'), JSON.stringify(info, null, 2) + '\n');
}

/**
 * Instalação LOCAL (no projeto): copia .claude/ e .raxos-core/ para o cwd.
 */
function installProject(opts = {}) {
  const targetDir = opts.targetDir || process.cwd();
  const force = !!opts.force;
  const log = opts.quiet ? () => {} : (m) => console.log(m);
  const totals = { copied: 0, skipped: 0, dirs: 0 };

  for (const comp of ['.claude', '.raxos-core']) {
    const src = path.join(TEMPLATE_DIR, comp);
    if (!fs.existsSync(src)) continue;
    const acc = { copied: 0, skipped: 0, dirs: 0 };
    copyRecursive(src, path.join(targetDir, comp), { force }, acc);
    totals.copied += acc.copied; totals.skipped += acc.skipped; totals.dirs += acc.dirs;
    log(status.ok(`${colors.cream(comp)} ${colors.dim(`(${acc.copied} arquivos${acc.skipped ? `, ${acc.skipped} preservados` : ''})`)}`));
  }

  writeMarker(path.join(targetDir, '.raxos'), {
    name: 'raxos', version: PKG.version, scope: 'project',
    installedAt: new Date().toISOString(), mode: force ? 'force' : 'merge',
  });
  return totals;
}

/**
 * Instalação GLOBAL (na config do Claude Code do usuário): agentes e comandos
 * ficam disponíveis em QUALQUER projeto. Reescreve caminhos para absolutos e
 * NUNCA sobrescreve a config existente do usuário (CLAUDE.md / settings.json
 * não são tocados; demais arquivos só são criados se não existirem, exceto --force).
 */
function installGlobal(opts = {}) {
  const home = opts.home || os.homedir();
  const force = !!opts.force;
  const log = opts.quiet ? () => {} : (m) => console.log(m);
  const transform = (content) => rewriteGlobalPaths(content, home);
  const totals = { copied: 0, skipped: 0, dirs: 0 };

  // Subdiretórios de .claude/ que vão para ~/.claude/ (preservando o resto da config).
  const claudeSub = ['agents', 'commands', 'skills', 'hooks', 'rules'];
  for (const sub of claudeSub) {
    const src = path.join(TEMPLATE_DIR, '.claude', sub);
    if (!fs.existsSync(src)) continue;
    const acc = { copied: 0, skipped: 0, dirs: 0 };
    copyRecursive(src, path.join(home, '.claude', sub), { force, transform }, acc);
    totals.copied += acc.copied; totals.skipped += acc.skipped; totals.dirs += acc.dirs;
    log(status.ok(`${colors.cream('~/.claude/' + sub)} ${colors.dim(`(${acc.copied} arquivos${acc.skipped ? `, ${acc.skipped} preservados` : ''})`)}`));
  }

  // Runtime → ~/.raxos-core/
  const rtSrc = path.join(TEMPLATE_DIR, '.raxos-core');
  if (fs.existsSync(rtSrc)) {
    const acc = { copied: 0, skipped: 0, dirs: 0 };
    copyRecursive(rtSrc, path.join(home, '.raxos-core'), { force, transform }, acc);
    totals.copied += acc.copied; totals.skipped += acc.skipped; totals.dirs += acc.dirs;
    log(status.ok(`${colors.cream('~/.raxos-core')} ${colors.dim(`(${acc.copied} arquivos${acc.skipped ? `, ${acc.skipped} preservados` : ''})`)}`));
  }

  writeMarker(path.join(home, '.raxos'), {
    name: 'raxos', version: PKG.version, scope: 'global',
    installedAt: new Date().toISOString(), mode: force ? 'force' : 'merge', home,
  });
  return totals;
}

/** Lê info da instalação (procura global em ~/.raxos, depois local no cwd). */
function readLocalVersion(targetDir = process.cwd()) {
  for (const p of [
    path.join(os.homedir(), '.raxos', 'version.json'),
    path.join(targetDir, '.raxos', 'version.json'),
  ]) {
    if (fs.existsSync(p)) {
      try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { /* noop */ }
    }
  }
  return null;
}

module.exports = { installProject, installGlobal, readLocalVersion, TEMPLATE_DIR };
