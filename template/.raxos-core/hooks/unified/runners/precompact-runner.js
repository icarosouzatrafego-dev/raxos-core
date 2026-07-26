'use strict';

/**
 * PreCompact Runner — Session Digest
 *
 * Implementa o contrato consumido por .claude/hooks/precompact-session-digest.cjs,
 * que já procura este arquivo mas não o encontrava: o pacote não o distribuía.
 *
 * Antes de cada compactação de contexto, lê o transcript da sessão e grava um
 * digest em markdown, para que a próxima janela de contexto tenha um resumo do
 * que já foi feito.
 *
 * Contrato do ctx (montado pelo hook):
 *   { sessionId, projectDir, transcriptPath, trigger, hookEventName, provider }
 *
 * Regras: fire-and-forget, nunca lança, nunca escreve em stderr.
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

const MAX_PROMPTS = 20;
const MAX_FILES = 40;
const MAX_COMMANDS = 25;
const MAX_TRANSCRIPT_BYTES = 64 * 1024 * 1024; // 64 MB — acima disso, desiste

/** Lê um arquivo sem nunca lançar. */
function safeRead(filePath) {
  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile() || stat.size > MAX_TRANSCRIPT_BYTES) return '';
    return fs.readFileSync(filePath, 'utf8');
  } catch (_) {
    return '';
  }
}

/** Converte o transcript JSONL em uma lista de entradas, ignorando linhas inválidas. */
function parseTranscript(filePath) {
  const raw = safeRead(filePath);
  if (!raw) return [];
  const entries = [];
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      entries.push(JSON.parse(trimmed));
    } catch (_) {
      // linha truncada/corrompida — ignora
    }
  }
  return entries;
}

/** Normaliza o campo `content` de uma mensagem para um array de blocos. */
function blocksOf(entry) {
  const content = entry && entry.message && entry.message.content;
  if (typeof content === 'string') return [{ type: 'text', text: content }];
  return Array.isArray(content) ? content : [];
}

function truncate(text, max) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? clean.slice(0, max - 1) + '…' : clean;
}

/** Extrai os dados relevantes do transcript. */
function summarize(entries) {
  const prompts = [];
  const files = new Set();
  const commands = [];
  const agents = new Set();
  let assistantTurns = 0;
  let firstTs = null;
  let lastTs = null;

  for (const entry of entries) {
    if (entry && entry.timestamp) {
      if (!firstTs) firstTs = entry.timestamp;
      lastTs = entry.timestamp;
    }

    if (entry && entry.type === 'user') {
      for (const block of blocksOf(entry)) {
        // tool_result também chega como mensagem de user — não é prompt humano
        if (block && block.type === 'text' && block.text) {
          const text = truncate(block.text, 220);
          if (text && !text.startsWith('<system-reminder>')) prompts.push(text);
        }
      }
      continue;
    }

    if (entry && entry.type === 'assistant') {
      assistantTurns++;
      for (const block of blocksOf(entry)) {
        if (!block || block.type !== 'tool_use') continue;
        const input = block.input || {};
        const name = String(block.name || '');

        if (input.file_path && /^(Write|Edit|NotebookEdit)$/.test(name)) {
          files.add(String(input.file_path));
        }
        if (input.command && /^(Bash|PowerShell)$/.test(name)) {
          commands.push(truncate(input.command, 120));
        }
        if (name === 'Agent' && input.subagent_type) {
          agents.add(String(input.subagent_type));
        }
      }
    }
  }

  return {
    prompts,
    files: [...files],
    commands,
    agents: [...agents],
    assistantTurns,
    firstTs,
    lastTs,
  };
}

function bulletList(items, max, empty) {
  if (!items.length) return `_${empty}_`;
  const shown = items.slice(-max);
  const omitted = items.length - shown.length;
  const lines = shown.map((i) => `- ${i}`);
  if (omitted > 0) lines.unshift(`- _(${omitted} anteriores omitidos)_`);
  return lines.join('\n');
}

function buildDigest(ctx, data) {
  const now = new Date().toISOString();
  return [
    `# Digest de sessão — ${now.slice(0, 10)}`,
    '',
    `- **Sessão:** \`${ctx.sessionId || 'desconhecida'}\``,
    `- **Projeto:** \`${ctx.projectDir || '—'}\``,
    `- **Gatilho da compactação:** ${ctx.trigger || 'auto'}`,
    `- **Gerado em:** ${now}`,
    `- **Início / fim do transcript:** ${data.firstTs || '—'} → ${data.lastTs || '—'}`,
    `- **Turnos do assistente:** ${data.assistantTurns}`,
    '',
    '## Pedidos do usuário',
    '',
    bulletList(data.prompts, MAX_PROMPTS, 'nenhum prompt capturado'),
    '',
    '## Arquivos criados ou editados',
    '',
    bulletList(data.files, MAX_FILES, 'nenhum arquivo modificado'),
    '',
    '## Comandos executados',
    '',
    bulletList(data.commands, MAX_COMMANDS, 'nenhum comando executado'),
    '',
    '## Subagentes acionados',
    '',
    bulletList(data.agents, 10, 'nenhum subagente acionado'),
    '',
  ].join('\n');
}

/** Escolhe um diretório gravável para o digest. */
function resolveOutputDir(projectDir) {
  const candidates = [
    projectDir ? path.join(projectDir, '.raxos', 'session-digests') : null,
    path.join(os.homedir(), '.raxos', 'session-digests'),
  ].filter(Boolean);

  for (const dir of candidates) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      fs.accessSync(dir, fs.constants.W_OK);
      return dir;
    } catch (_) {
      // tenta o próximo
    }
  }
  return null;
}

/**
 * Entrada chamada pelo hook PreCompact.
 * @param {object} ctx contexto montado por precompact-session-digest.cjs
 * @returns {Promise<string|null>} caminho do digest gravado, ou null
 */
async function onPreCompact(ctx = {}) {
  try {
    const entries = parseTranscript(ctx.transcriptPath);
    if (!entries.length) return null;

    const data = summarize(entries);
    const outDir = resolveOutputDir(ctx.projectDir);
    if (!outDir) return null;

    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const shortId = String(ctx.sessionId || 'sessao').slice(0, 8);
    const target = path.join(outDir, `${stamp}-${shortId}.md`);
    const digest = buildDigest(ctx, data);

    fs.writeFileSync(target, digest, 'utf8');
    try {
      fs.writeFileSync(path.join(outDir, 'latest.md'), digest, 'utf8');
    } catch (_) {
      // latest.md é conveniência — falha não invalida o digest
    }
    return target;
  } catch (_) {
    return null; // nunca propaga erro para o hook
  }
}

module.exports = { onPreCompact, parseTranscript, summarize, buildDigest };
