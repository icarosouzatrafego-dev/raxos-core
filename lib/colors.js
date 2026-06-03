/**
 * RAXOS — Paleta de cores para terminal (ANSI truecolor, zero dependências)
 *
 * Marca RAXOS: Acid Lime sobre superfícies escuras + Cream para destaques.
 *   - Lime  #D1FF02  (primária: logo, títulos, CTAs)
 *   - Cream #F4F4E8  (secundária: destaques importantes)
 *   - Black #0B0B0B  (fundo da marca)
 *
 * Sem dependências externas para funcionar instantaneamente via `npx`.
 */

'use strict';

// Suporte a cor. Desliga com NO_COLOR ou TERM=dumb. Liga quando há TTY,
// quando FORCE_COLOR está setado, ou quando o terminal anuncia truecolor
// via COLORTERM (cobre npx e a maioria dos terminais modernos).
const _force = process.env.FORCE_COLOR;
const SUPPORTS_COLOR =
  !process.env.NO_COLOR &&
  process.env.TERM !== 'dumb' &&
  (process.stdout.isTTY === true ||
    _force === '1' ||
    _force === '2' ||
    _force === '3' ||
    _force === 'true' ||
    /^(truecolor|24bit)$/i.test(process.env.COLORTERM || ''));

const RESET = '\x1b[0m';

function rgb(r, g, b) {
  return (text) => (SUPPORTS_COLOR ? `\x1b[38;2;${r};${g};${b}m${text}${RESET}` : String(text));
}

function style(code) {
  return (text) => (SUPPORTS_COLOR ? `\x1b[${code}m${text}${RESET}` : String(text));
}

const colors = {
  // Marca
  lime: rgb(209, 255, 2), // #D1FF02 — primária
  limeDim: rgb(139, 166, 0), // #8BA600 — lima suave
  cream: rgb(244, 244, 232), // #F4F4E8 — secundária
  white: rgb(250, 250, 250),
  gray: rgb(148, 148, 148),
  dim: rgb(100, 100, 100),

  // Funcionais
  success: rgb(16, 185, 129),
  warning: rgb(245, 158, 11),
  error: rgb(239, 68, 68),
  info: rgb(96, 165, 250),

  // Estilos
  bold: style('1'),
  underline: style('4'),
  reset: RESET,
};

// Atalhos semânticos
const status = {
  ok: (msg) => `${colors.success('✓')} ${msg}`,
  warn: (msg) => `${colors.warning('⚠')} ${msg}`,
  err: (msg) => `${colors.error('✗')} ${msg}`,
  info: (msg) => `${colors.info('ℹ')} ${msg}`,
  step: (msg) => `${colors.lime('▸')} ${msg}`,
};

module.exports = { colors, status, SUPPORTS_COLOR };
