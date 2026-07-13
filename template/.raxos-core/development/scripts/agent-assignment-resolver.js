#!/usr/bin/env node

/**
 * Agent Assignment Resolver
 * Story: 6.1.7.1 - Task Content Completion
 * Purpose: Resolve {TODO: Agent Name} placeholders in all 114 task files
 * 
 * Maps tasks to agents based on:
 * 1. Task filename prefix (dev-, qa-, po-, etc.)
 * 2. Agent capability definitions from agent files
 */

const fs = require('fs');
const path = require('path');

// Configuration
const TASKS_DIR = path.join(__dirname, '../tasks');
const _AGENTS_DIR = path.join(__dirname, '../agents');
const TODO_PATTERN = /responsável: \{TODO: Agent Name\}/g;

// Agent mapping based on task filename prefixes and agent capabilities
const AGENT_MAPPINGS = {
  'dev-': 'Dex (Builder)',
  'qa-': 'Quinn (Guardian)',
  'po-': 'Pax (Balancer)',
  'sm-': 'River (Facilitator)',
  'pm-': 'Morgan (Strategist)',
  'architect-': 'Aria (Visionary)',
  'analyst-': 'Atlas (Decoder)',
  'ux-': 'Uma (Empathizer)',
  'db-': 'Dara (Sage)',
  'github-devops-': 'Gage (Automator)',
  'data-engineer-': 'Dara (Sage)',
};

// Generic task mappings (tasks without clear prefix)
const GENERIC_TASK_MAPPINGS = {
  'elicitacao-avancada.md': 'Atlas (Decoder)',
  'analisar-framework.md': 'Aria (Visionary)',
  'analisar-performance.md': 'Dex (Builder)',
  'aplicar-correcoes-qa.md': 'Dex (Builder)',
  'auditar-codebase.md': 'Quinn (Guardian)',
  'auditar-config-tailwind.md': 'Uma (Empathizer)',
  'auditar-utilitarios.md': 'Quinn (Guardian)',
  'iniciar-biblioteca-shadcn.md': 'Uma (Empathizer)',
  'brownfield-criar-epic.md': 'Morgan (Strategist)',
  'brownfield-criar-story.md': 'Pax (Balancer)',
  'construir-componente.md': 'Uma (Empathizer)',
  'calcular-roi.md': 'Morgan (Strategist)',
  'configuracao-ci-cd.md': 'Gage (Automator)',
  'limpar-utilitarios.md': 'Dex (Builder)',
  'edicao-colaborativa.md': 'River (Facilitator)',
  'compor-molecula.md': 'Uma (Empathizer)',
  'consolidar-padroes.md': 'Aria (Visionary)',
  'corrigir-rumo.md': 'Pax (Balancer)',
  'criar-agente.md': 'Orion (Commander)',
  'criar-story-brownfield.md': 'Pax (Balancer)',
  'criar-prompt-pesquisa-profunda.md': 'Atlas (Decoder)',
  'criar-doc.md': 'Morgan (Strategist)',
  'criar-proxima-story.md': 'River (Facilitator)',
  'criar-suite.md': 'Uma (Empathizer)',
  'criar-task.md': 'Orion (Commander)',
  'criar-workflow.md': 'Orion (Commander)',
  'depreciar-componente.md': 'Dex (Builder)',
  'documentar-projeto.md': 'Morgan (Strategist)',
  'executar-checklist.md': 'Quinn (Guardian)',
  'exportar-design-tokens-dtcg.md': 'Uma (Empathizer)',
  'estender-padrao.md': 'Uma (Empathizer)',
  'extrair-tokens.md': 'Uma (Empathizer)',
  'facilitar-sessao-brainstorming.md': 'Atlas (Decoder)',
  'gerar-prompt-frontend-ia.md': 'Uma (Empathizer)',
  'gerar-documentacao.md': 'Morgan (Strategist)',
  'gerar-estrategia-migracao.md': 'Dara (Sage)',
  'gerar-relatorio-impacto.md': 'Atlas (Decoder)',
  'auto-melhorar.md': 'Orion (Commander)',
  'indexar-docs.md': 'Morgan (Strategist)',
  'iniciar-status-projeto.md': 'River (Facilitator)',
  'integrate-expansion-pack.md': 'Dex (Builder)',
  'interacao-modo-kb.md': 'Orion (Commander)',
  'aprender-padroes.md': 'Uma (Empathizer)',
  'modificar-agente.md': 'Orion (Commander)',
  'modificar-task.md': 'Orion (Commander)',
  'modificar-workflow.md': 'Orion (Commander)',
  'automacao-pr.md': 'Gage (Automator)',
  'propor-modificacao.md': 'Atlas (Decoder)',
  'gestao-releases.md': 'Gage (Automator)',
  'auditoria-seguranca.md': 'Quinn (Guardian)',
  'varredura-seguranca.md': 'Quinn (Guardian)',
  'configurar-banco.md': 'Dara (Sage)',
  'configurar-design-system.md': 'Uma (Empathizer)',
  'fragmentar-doc.md': 'Morgan (Strategist)',
  'sincronizar-documentacao.md': 'Morgan (Strategist)',
  'atualizar-tailwind.md': 'Uma (Empathizer)',
  'testar-como-usuario.md': 'Quinn (Guardian)',
  'desfazer-ultimo.md': 'Dex (Builder)',
  'atualizar-manifest.md': 'Dex (Builder)',
  'validar-proxima-story.md': 'Quinn (Guardian)',
};

// Utility: Determine agent for task based on filename
function determineAgent(filename) {
  // Check prefix-based mappings first
  for (const [prefix, agent] of Object.entries(AGENT_MAPPINGS)) {
    if (filename.startsWith(prefix)) {
      return agent;
    }
  }
  
  // Check generic task mappings
  if (GENERIC_TASK_MAPPINGS[filename]) {
    return GENERIC_TASK_MAPPINGS[filename];
  }
  
  // Default to Dev if no clear match
  return 'UNKNOWN - NEEDS MANUAL REVIEW';
}

// Main: Process single task file
function processTaskFile(filename) {
  const filePath = path.join(TASKS_DIR, filename);
  
  // Skip backup files
  if (filename.includes('backup') || filename.includes('.legacy')) {
    return { skipped: true, reason: 'backup/legacy file' };
  }
  
  // Read file content
  const content = fs.readFileSync(filePath, 'utf8');
  
  // Check if TODO exists
  if (!TODO_PATTERN.test(content)) {
    return { skipped: true, reason: 'no TODO placeholder found' };
  }
  
  // Determine agent
  const agent = determineAgent(filename);
  
  if (agent === 'UNKNOWN - NEEDS MANUAL REVIEW') {
    return { 
      needsReview: true, 
      filename,
      reason: 'No clear agent mapping found',
    };
  }
  
  // Replace TODO with actual agent
  const updatedContent = content.replace(
    TODO_PATTERN,
    `responsável: ${agent}`,
  );
  
  // Write updated content
  fs.writeFileSync(filePath, updatedContent, 'utf8');
  
  return {
    processed: true,
    filename,
    agent,
  };
}

// Main: Process all task files
function main() {
  console.log('🚀 Agent Assignment Resolver\n');
  console.log(`📂 Processing tasks in: ${TASKS_DIR}\n`);
  
  // Get all .md files
  const files = fs.readdirSync(TASKS_DIR)
    .filter(f => f.endsWith('.md') && !f.includes('backup') && !f.includes('.legacy'))
    .sort();
  
  console.log(`📝 Found ${files.length} task files\n`);
  
  const results = {
    processed: [],
    skipped: [],
    needsReview: [],
    errors: [],
  };
  
  // Process each file
  files.forEach(filename => {
    try {
      const result = processTaskFile(filename);
      
      if (result.processed) {
        results.processed.push(result);
        console.log(`✅ ${result.filename} → ${result.agent}`);
      } else if (result.needsReview) {
        results.needsReview.push(result);
        console.log(`⚠️  ${result.filename} → NEEDS REVIEW`);
      } else if (result.skipped) {
        results.skipped.push({ filename, reason: result.reason });
      }
    } catch (error) {
      results.errors.push({ filename, error: error.message });
      console.error(`❌ ${filename}: ${error.message}`);
    }
  });
  
  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 Summary:');
  console.log(`   ✅ Processed: ${results.processed.length}`);
  console.log(`   ⚠️  Needs Review: ${results.needsReview.length}`);
  console.log(`   ⏭️  Skipped: ${results.skipped.length}`);
  console.log(`   ❌ Errors: ${results.errors.length}`);
  console.log('='.repeat(60) + '\n');
  
  // Save report
  const reportPath = path.join(__dirname, '../../.ai/task-1.2-agent-assignment-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(results, null, 2), 'utf8');
  console.log(`📄 Report saved: ${reportPath}\n`);
  
  return results;
}

// Execute if run directly
if (require.main === module) {
  try {
    const results = main();
    const exitCode = (results.errors.length > 0 || results.needsReview.length > 0) ? 1 : 0;
    process.exit(exitCode);
  } catch (error) {
    console.error('💥 Fatal error:', error.message);
    process.exit(1);
  }
}

module.exports = { determineAgent, processTaskFile };

