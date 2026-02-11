#!/usr/bin/env node

const { Command } = require('commander');
const chalk = require('chalk');
const path = require('path');
const fs = require('fs');

const { SkillScanner } = require('../lib/skill-scanner');
const { SkillParser } = require('../lib/skill-parser');
const { IndexGenerator } = require('../lib/index-generator');
const { CategoryManager } = require('../lib/category-manager');

const program = new Command();

program
  .name('skill-index-manager')
  .description('Automated OpenClaw skills index management')
  .version('1.0.0');

program
  .command('scan')
  .description('Scan skills directory and show statistics')
  .option('-p, --path <dir>', 'Skills directory path', '/root/.openclaw/workspace/skills')
  .action(async (options) => {
    console.log(chalk.blue('🔍 Scanning skills directory...'));
    
    const scanner = new SkillScanner({ skillsPath: options.path });
    const result = scanner.scan();
    
    console.log(chalk.green(`\n✅ Found ${result.count} skills:\n`));
    
    for (const skill of result.skills) {
      console.log(`  📦 ${chalk.cyan(skill.name)}`);
      console.log(`     Path: ${skill.path}`);
      console.log(`     Metadata: ${skill.metadataPath}`);
      console.log('');
    }
  });

program
  .command('update')
  .description('Regenerate all index files')
  .option('-s, --skills-path <dir>', 'Skills directory', '/root/.openclaw/workspace/skills')
  .option('-o, --output <dir>', 'Output directory', '/root/.openclaw/workspace/03_system/skills_index')
  .action(async (options) => {
    console.log(chalk.blue('🔄 Updating skills index...\n'));
    
    // Scan skills
    console.log(chalk.gray('  Scanning skills directory...'));
    const scanner = new SkillScanner({ skillsPath: options.skillsPath });
    const scanResult = scanner.scan();
    
    // Parse metadata
    console.log(chalk.gray('  Parsing skill metadata...'));
    const parser = new SkillParser();
    const skills = [];
    
    for (const skillInfo of scanResult.skills) {
      try {
        const metadata = parser.parse(skillInfo.metadataPath);
        skills.push(metadata);
      } catch (e) {
        console.warn(chalk.yellow(`  ⚠️  Failed to parse ${skillInfo.name}: ${e.message}`));
      }
    }
    
    // Generate index files
    console.log(chalk.gray('  Generating index files...'));
    const generator = new IndexGenerator();
    generator.generateAll(skills, options.output);
    
    // Update category symlinks
    console.log(chalk.gray('  Updating category symlinks...'));
    const categoryManager = new CategoryManager();
    const symlinkResult = categoryManager.updateAllSymlinks(
      skills,
      options.output,
      options.skillsPath
    );
    
    console.log(chalk.green('\n✅ Index updated successfully!\n'));
    console.log(`  📊 Skills indexed: ${skills.length}`);
    console.log(`  📁 Output directory: ${options.output}`);
    console.log(`  🔗 Symlinks created: ${symlinkResult.created}`);
    console.log(`  🗑️  Orphaned links removed: ${symlinkResult.removed}`);
    console.log('');
    console.log(chalk.gray('  Generated files:'));
    console.log(chalk.gray('    - SKILLS_INDEX.md'));
    console.log(chalk.gray('    - QUICK_REFERENCE.md'));
    console.log(chalk.gray('    - skills.json'));
  });

program
  .command('list')
  .description('List all skills with metadata')
  .option('-p, --path <dir>', 'Skills directory', '/root/.openclaw/workspace/skills')
  .option('-f, --format <format>', 'Output format (table|json)', 'table')
  .action(async (options) => {
    const scanner = new SkillScanner({ skillsPath: options.path });
    const scanResult = scanner.scan();
    
    const parser = new SkillParser();
    const skills = [];
    
    for (const skillInfo of scanResult.skills) {
      try {
        const metadata = parser.parse(skillInfo.metadataPath);
        skills.push(metadata);
      } catch (e) {
        console.warn(chalk.yellow(`⚠️  Failed to parse ${skillInfo.name}`));
      }
    }
    
    if (options.format === 'json') {
      console.log(JSON.stringify(skills, null, 2));
    } else {
      console.log(chalk.blue(`\n📦 ${skills.length} Skills:\n`));
      
      for (const skill of skills) {
        const version = skill.version ? chalk.gray(`@${skill.version}`) : '';
        const category = chalk.yellow(`[${skill.category}]`);
        console.log(`  ${category} ${chalk.cyan(skill.name)}${version}`);
        if (skill.description) {
          console.log(`    ${skill.description.substring(0, 60)}...`);
        }
        console.log('');
      }
    }
  });

program
  .command('search')
  .description('Search skills by keyword')
  .argument('<keyword>', 'Search keyword')
  .option('-p, --path <dir>', 'Skills directory', '/root/.openclaw/workspace/skills')
  .action(async (keyword, options) => {
    console.log(chalk.blue(`🔍 Searching for "${keyword}"...\n`));
    
    const scanner = new SkillScanner({ skillsPath: options.path });
    const scanResult = scanner.scan();
    
    const parser = new SkillParser();
    const matches = [];
    
    for (const skillInfo of scanResult.skills) {
      try {
        const metadata = parser.parse(skillInfo.metadataPath);
        const searchText = [
          metadata.name,
          metadata.description,
          ...(metadata.keywords || [])
        ].join(' ').toLowerCase();
        
        if (searchText.includes(keyword.toLowerCase())) {
          matches.push(metadata);
        }
      } catch (e) {
        // Skip failed parses
      }
    }
    
    if (matches.length === 0) {
      console.log(chalk.yellow('  No matching skills found.\n'));
    } else {
      console.log(chalk.green(`  Found ${matches.length} matching skill(s):\n`));
      for (const skill of matches) {
        console.log(`  📦 ${chalk.cyan(skill.name)}`);
        if (skill.description) {
          console.log(`     ${skill.description.substring(0, 80)}...`);
        }
        console.log('');
      }
    }
  });

program
  .command('validate')
  .description('Validate index integrity')
  .option('-o, --output <dir>', 'Index directory', '/root/.openclaw/workspace/03_system/skills_index')
  .action(async (options) => {
    console.log(chalk.blue('🔍 Validating index integrity...\n'));
    
    const categoryManager = new CategoryManager();
    const result = categoryManager.validateSymlinks(options.output);
    
    console.log(chalk.green(`  ✅ Valid links: ${result.valid.length}`));
    
    if (result.broken.length > 0) {
      console.log(chalk.red(`  ❌ Broken links: ${result.broken.length}\n`));
      for (const link of result.broken) {
        console.log(chalk.red(`     - ${link.category}/${link.name}`));
      }
    } else {
      console.log(chalk.green('  ✅ No broken links found'));
    }
    
    // Check required files
    const requiredFiles = ['SKILLS_INDEX.md', 'QUICK_REFERENCE.md', 'skills.json'];
    console.log(chalk.gray('\n  Checking required files:'));
    
    for (const file of requiredFiles) {
      const filePath = path.join(options.output, file);
      if (fs.existsSync(filePath)) {
        console.log(chalk.green(`    ✅ ${file}`));
      } else {
        console.log(chalk.red(`    ❌ ${file} (missing)`));
      }
    }
    
    console.log('');
  });

program
  .command('init')
  .description('Initialize skills_index directory structure')
  .option('-p, --path <dir>', 'Output directory', '/root/.openclaw/workspace/03_system/skills_index')
  .action(async (options) => {
    console.log(chalk.blue('🏗️  Initializing skills index directory...\n'));
    
    const categoryManager = new CategoryManager();
    categoryManager.createCategoryStructure(options.path);
    
    console.log(chalk.green('✅ Directory structure created!\n'));
    console.log(chalk.gray('  Created categories:'));
    
    const categories = [
      '01_core', '02_memory', '03_notion', '04_task_workflow',
      '05_document', '06_security', '07_publishing'
    ];
    
    for (const cat of categories) {
      console.log(chalk.gray(`    - by_category/${cat}/`));
    }
    
    console.log('');
  });

program.parse();
