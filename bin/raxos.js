#!/usr/bin/env node

/**
 * RAXOS — CLI
 * Sistema Operacional de Agentes de IA para Claude Code.
 * Entry point standalone (sem dependências externas, compatível com npx).
 */

'use strict';

const path = require('path');
const fs = require('fs');

const { colors, status } = require('../lib/colors');
const { renderLogo } = require('../lib/logo');
const { install, readLocalVersion } = require('../lib/install');

const PKG = require('../package.json');

const args = process.argv.slice(2);
const command = (args[0] || 'help').toLowerCase();

function has(flag) {
  return args.includes(flag);
}

function showLogo() {
  console.log(renderLogo({ version: PKG.version }));
}

function cmdInstall() {
  showLogo();
  const force = has('--force') || has('-f');
  const targetDir = process.cwd();

  console.log(colors.bold(colors.lime('  Instalando RAXOS neste projeto…')));
  console.log(colors.dim(`  Diretório: ${targetDir}`));
  console.log('');

  const existing = readLocalVersion(targetDir);
  if (existing && !force) {
    console.log(
      status.warn(
        `RAXOS v${existing.version} já instalado. Arquivos existentes serão preservados (use ${colors.cream('--force')} para sobrescrever).`
      )
    );
    console.log('');
  }

  let totals;
  try {
    totals = install({ targetDir, force });
  } catch (err) {
    console.log(status.err(`Falha na instalação: ${err.message}`));
    process.exit(1);
  }

  console.log('');
  console.log(status.ok(colors.bold(colors.success('RAXOS instalado com sucesso!'))));
  console.log(
    colors.dim(
      `  ${totals.copied} arquivos copiados, ${totals.dirs} pastas` +
        (totals.skipped ? `, ${totals.skipped} preservados` : '')
    )
  );
  console.log('');
  printNextSteps();
}

function printNextSteps() {
  const c = colors;
  console.log(c.bold(c.cream('  Próximos passos:')));
  console.log('');
  console.log(`  ${c.lime('1.')} Abra este projeto no ${c.cream('Claude Code')}.`);
  console.log(
    `  ${c.lime('2.')} Os agentes RAXOS já estão disponíveis em ${c.cream('.claude/agents/')}.`
  );
  console.log(`  ${c.lime('3.')} Ative o orquestrador digitando ${c.cream('@raxos')} no Claude Code.`);
  console.log('');
  console.log(c.bold(c.cream('  Time de agentes (em português):')));
  const team = [
    ['@raxos', 'Orquestrador master'],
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
    console.log(`    ${c.lime(name.padEnd(15))} ${c.dim(desc)}`);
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
    console.log(status.ok(`Instalação local: v${local.version} (${local.mode})`));
    console.log(colors.dim(`  Instalado em: ${new Date(local.installedAt).toLocaleString()}`));
    if (local.version !== PKG.version) {
      console.log(
        status.warn(
          `Versão diferente do pacote (local v${local.version}, pacote v${PKG.version}). Rode 'npx raxos update'.`
        )
      );
    }
  } else {
    console.log(status.info("Nenhuma instalação local encontrada. Rode 'npx raxos install'."));
  }
  console.log('');
}

function cmdUpdate() {
  showLogo();
  console.log(colors.bold(colors.lime('  Atualizando RAXOS (sobrescrevendo arquivos do framework)…')));
  console.log(
    colors.dim('  Seus arquivos de projeto fora de .claude/.raxos-core não são tocados.')
  );
  console.log('');
  let totals;
  try {
    totals = install({ targetDir: process.cwd(), force: true });
  } catch (err) {
    console.log(status.err(`Falha na atualização: ${err.message}`));
    process.exit(1);
  }
  console.log('');
  console.log(status.ok(colors.bold(colors.success(`RAXOS atualizado para v${PKG.version}!`))));
  console.log(colors.dim(`  ${totals.copied} arquivos atualizados.`));
  console.log('');
}

function cmdHelp() {
  showLogo();
  const c = colors;
  console.log(c.bold(c.cream('  Uso:')) + ' ' + c.lime('npx raxos <comando>'));
  console.log('');
  console.log(c.bold(c.cream('  Comandos:')));
  const cmds = [
    ['install', 'Instala o RAXOS no projeto atual (preserva arquivos existentes)'],
    ['install --force', 'Instala sobrescrevendo arquivos existentes'],
    ['update', 'Atualiza os arquivos do framework para esta versão'],
    ['info', 'Mostra informações do sistema e da instalação'],
    ['logo', 'Exibe a logo do RAXOS'],
    ['version', 'Mostra a versão do pacote'],
    ['help', 'Mostra esta ajuda'],
  ];
  for (const [cmd, desc] of cmds) {
    console.log(`    ${c.lime(cmd.padEnd(18))} ${c.dim(desc)}`);
  }
  console.log('');
  console.log(c.dim('  Exemplo:  cd meu-projeto && npx raxos install'));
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
