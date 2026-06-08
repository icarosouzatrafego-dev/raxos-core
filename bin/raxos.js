#!/usr/bin/env node

/**
 * RAXOS — CLI
 * Sistema Operacional de Agentes de IA para Claude Code.
 * Entry point standalone (sem dependências externas, compatível com npx).
 */

'use strict';

const path = require('path');
const os = require('os');

const { colors, status } = require('../lib/colors');
const { renderLogo } = require('../lib/logo');
const { installGlobal, installProject, readLocalVersion } = require('../lib/install');

const PKG = require('../package.json');

const args = process.argv.slice(2);
const command = (args[0] || 'help').toLowerCase();

function has(...flags) {
  return flags.some((f) => args.includes(f));
}

function showLogo() {
  console.log(renderLogo({ version: PKG.version }));
}

function cmdInstall() {
  showLogo();
  const force = has('--force', '-f');
  // Global é o PADRÃO. Use --local/--project para instalar só no projeto atual.
  const local = has('--local', '--project', '-l');

  if (local) {
    const targetDir = process.cwd();
    console.log(colors.bold(colors.lime('  Instalando RAXOS neste projeto (modo local)…')));
    console.log(colors.dim(`  Diretório: ${targetDir}`));
    console.log('');
    runInstall(() => installProject({ targetDir, force }), 'local');
  } else {
    const home = os.homedir();
    console.log(colors.bold(colors.lime('  Instalando RAXOS GLOBALMENTE…')));
    console.log(colors.dim(`  Config do Claude Code: ${path.join(home, '.claude')}`));
    console.log(colors.dim('  Disponível em TODOS os seus projetos. Arquivos existentes são preservados.'));
    console.log('');
    runInstall(() => installGlobal({ home, force }), 'global');
  }
}

function runInstall(fn, scope) {
  let totals;
  try {
    totals = fn();
  } catch (err) {
    console.log(status.err(`Falha na instalação: ${err.message}`));
    process.exit(1);
  }
  console.log('');
  console.log(status.ok(colors.bold(colors.success('RAXOS instalado com sucesso!'))));
  console.log(colors.dim(`  ${totals.copied} arquivos copiados, ${totals.dirs} pastas` + (totals.skipped ? `, ${totals.skipped} preservados` : '')));
  console.log('');
  printNextSteps(scope);
}

function printNextSteps(scope) {
  const c = colors;
  console.log(c.bold(c.cream('  Próximos passos:')));
  console.log('');
  if (scope === 'global') {
    console.log(`  ${c.lime('1.')} Reinicie o ${c.cream('Claude Code')} (pra ele reler a config global).`);
    console.log(`  ${c.lime('2.')} Em ${c.cream('qualquer projeto')}, digite ${c.cream('/')} ou ${c.cream('@')} e os agentes RAXOS aparecem.`);
    console.log(`  ${c.lime('3.')} Comece pelo orquestrador: ${c.cream('@raxos')}.`);
  } else {
    console.log(`  ${c.lime('1.')} Abra este projeto no ${c.cream('Claude Code')}.`);
    console.log(`  ${c.lime('2.')} Os agentes estão em ${c.cream('.claude/agents/')}.`);
    console.log(`  ${c.lime('3.')} Ative o orquestrador digitando ${c.cream('@raxos')}.`);
  }
  console.log('');
  console.log(c.bold(c.cream('  Time de agentes (em português):')));
  console.log('');
  console.log(`    ${c.bold(c.lime('👑 @raxos'.padEnd(16)))} ${c.bold(c.cream('LÍDER / Orquestrador'))} ${c.dim('— comece por aqui')}`);
  console.log('');
  const team = [
    ['@mestre', 'Cria as stories (Scrum Master)'],
    ['@produto', 'Valida as stories (Product Owner)'],
    ['@desenvolvedor', 'Implementa o código'],
    ['@qualidade', 'Revisa e faz o QA gate'],
    ['@arquiteto', 'Arquitetura e design técnico'],
    ['@dados', 'Banco de dados e schema'],
    ['@devops', 'Git, deploy e infraestrutura'],
    ['@gerente', 'PRDs e direção de produto'],
    ['@analista', 'Pesquisa e análise'],
    ['@designer', 'UX e interface'],
  ];
  for (const [name, desc] of team) {
    console.log(`    ${c.lime(name.padEnd(16))} ${c.dim(desc)}`);
  }
  console.log('');
  console.log(c.dim('  Documentação: README.md  ·  Fluxo: Story Development Cycle'));
  console.log('');
}

function cmdVersion() {
  console.log(PKG.version);
}

function cmdInfo() {
  showLogo();
  console.log(colors.bold(colors.cream('  Informações do RAXOS')));
  console.log('');
  console.log(`  ${colors.lime('Versão do pacote:')} ${PKG.version}`);
  console.log(`  ${colors.lime('Node.js:')}          ${process.version}`);
  console.log(`  ${colors.lime('Plataforma:')}       ${process.platform} (${process.arch})`);
  console.log(`  ${colors.lime('Diretório atual:')}  ${process.cwd()}`);
  console.log('');

  const local = readLocalVersion(process.cwd());
  if (local) {
    console.log(status.ok(`Instalação ${local.scope || 'local'}: v${local.version} (${local.mode})`));
    console.log(colors.dim(`  Instalado em: ${new Date(local.installedAt).toLocaleString()}`));
    if (local.version !== PKG.version) {
      console.log(status.warn(`Versão diferente do pacote (local v${local.version}, pacote v${PKG.version}). Rode 'npx raxos update'.`));
    }
  } else {
    console.log(status.info("Nenhuma instalação encontrada. Rode 'npx raxos install'."));
  }
  console.log('');
}

function cmdUpdate() {
  showLogo();
  const local = has('--local', '--project', '-l');
  console.log(colors.bold(colors.lime(`  Atualizando RAXOS (${local ? 'projeto' : 'global'}, sobrescrevendo o framework)…`)));
  console.log('');
  if (local) {
    runInstall(() => installProject({ targetDir: process.cwd(), force: true }), 'local');
  } else {
    runInstall(() => installGlobal({ home: os.homedir(), force: true }), 'global');
  }
}

function cmdHelp() {
  showLogo();
  const c = colors;
  console.log(c.bold(c.cream('  Uso:')) + ' ' + c.lime('npx raxos <comando>'));
  console.log('');
  console.log(c.bold(c.cream('  Comandos:')));
  const cmds = [
    ['install', 'Instala GLOBALMENTE (padrão) — agentes em todos os projetos'],
    ['install --local', 'Instala só no projeto atual'],
    ['install --force', 'Sobrescreve arquivos existentes'],
    ['update', 'Atualiza os arquivos do framework'],
    ['info', 'Informações do sistema e da instalação'],
    ['logo', 'Exibe a logo do RAXOS'],
    ['version', 'Versão do pacote'],
    ['help', 'Esta ajuda'],
  ];
  for (const [cmd, desc] of cmds) {
    console.log(`    ${c.lime(cmd.padEnd(18))} ${c.dim(desc)}`);
  }
  console.log('');
  console.log(c.dim('  Exemplo:  npx raxos install   (global, vale para todos os projetos)'));
  console.log('');
}

function main() {
  switch (command) {
    case 'install':
    case 'init':
      return cmdInstall();
    case 'update':
    case 'upgrade':
      return cmdUpdate();
    case 'info':
    case 'status':
      return cmdInfo();
    case 'logo':
    case 'banner':
      return showLogo();
    case 'version':
    case '--version':
    case '-v':
      return cmdVersion();
    case 'help':
    case '--help':
    case '-h':
      return cmdHelp();
    default:
      console.log(status.err(`Comando desconhecido: ${command}`));
      console.log('');
      return cmdHelp();
  }
}

main();
