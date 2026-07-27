/**
 * RAXOS — Logo ASCII gigante para o terminal.
 * Montada por letra para garantir alinhamento. Estilo bloco (figlet "ANSI Shadow").
 */

'use strict';

const { colors } = require('./colors');

// Cada letra: 6 linhas, largura própria. Espaçadas por 1 coluna na junção.
const LETTERS = {
  R: ['██████╗ ', '██╔══██╗', '██████╔╝', '██╔══██╗', '██║  ██║', '╚═╝  ╚═╝'],
  A: [' █████╗ ', '██╔══██╗', '███████║', '██╔══██║', '██║  ██║', '╚═╝  ╚═╝'],
  X: ['██╗  ██╗', '╚██╗██╔╝', ' ╚███╔╝ ', ' ██╔██╗ ', '██╔╝ ██╗', '╚═╝  ╚═╝'],
  O: [' ██████╗ ', '██╔═══██╗', '██║   ██║', '██║   ██║', '╚██████╔╝', ' ╚═════╝ '],
  S: ['███████╗', '██╔════╝', '███████╗', '╚════██║', '███████║', '╚══════╝'],
};

function buildWord(word) {
  const rows = ['', '', '', '', '', ''];
  const chars = word.split('');
  chars.forEach((ch, idx) => {
    const glyph = LETTERS[ch];
    if (!glyph) return;
    for (let r = 0; r < 6; r++) {
      rows[r] += glyph[r] + (idx < chars.length - 1 ? ' ' : '');
    }
  });
  return rows;
}

const RAXOS_ROWS = buildWord('RAXOS');

/**
 * Retorna a logo RAXOS colorida (string multilinha).
 * @param {object} [opts]
 * @param {string} [opts.tagline] subtítulo opcional
 * @param {string} [opts.version] versão opcional
 */
function renderLogo(opts = {}) {
  const lime = colors.lime;
  const cream = colors.cream;
  const dim = colors.dim;

  const top = dim('  ┌' + '─'.repeat(52) + '┐');
  const bottom = dim('  └' + '─'.repeat(52) + '┘');

  const lines = [];
  lines.push('');
  RAXOS_ROWS.forEach((row) => {
    lines.push('  ' + lime(row));
  });
  lines.push('');

  // Faixa da marca
  const tagline = opts.tagline || 'Sistema Operacional de Agentes de IA para Claude Code';
  lines.push('  ' + cream(tagline));
  if (opts.version) {
    lines.push('  ' + dim('v' + opts.version + '  ·  github.com/icarosouzatrafego-dev/raxos-core'));
  }
  lines.push('');

  return lines.join('\n');
}

/** Logo compacta de 1 linha (para headers menores). */
function renderMini() {
  return colors.lime('▰▰ RAXOS ▰▰');
}

module.exports = { renderLogo, renderMini, RAXOS_ROWS };
