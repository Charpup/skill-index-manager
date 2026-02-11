const fs = require('fs');
const path = require('path');
const Handlebars = require('handlebars');

/**
 * IndexGenerator - Generates index files from parsed skill metadata
 */
class IndexGenerator {
  constructor(options = {}) {
    this.templatesDir = options.templatesDir || path.join(__dirname, '../templates');
  }

  /**
   * Generate all index files
   * @param {SkillMetadata[]} skills - Array of skill metadata
   * @param {string} outputPath - Output directory path
   */
  generateAll(skills, outputPath) {
    this.generateSkillsIndex(skills, outputPath);
    this.generateQuickReference(skills, outputPath);
    this.generateSkillsJson(skills, outputPath);
  }

  /**
   * Generate SKILLS_INDEX.md file
   * @param {SkillMetadata[]} skills - Array of skill metadata
   * @param {string} outputPath - Output directory path
   */
  generateSkillsIndex(skills, outputPath) {
    const categories = this.groupByCategory(skills);
    
    let content = `# 🔧 OpenClaw Skills Index\n\n`;
    content += `> Auto-generated skill catalog | ${skills.length} skills | Updated: ${new Date().toISOString().split('T')[0]}\n\n---\n\n`;
    
    // Table of Contents
    content += `## 📚 Categories\n\n`;
    for (const [catId, catData] of Object.entries(categories)) {
      content += `- [${catData.name}](#${catId.replace(/_/g, '-')}) (${catData.skills.length} skills)\n`;
    }
    content += '\n---\n\n';

    // Category sections
    for (const [catId, catData] of Object.entries(categories)) {
      content += `## ${catData.name}\n\n`;
      content += `| Skill | Version | Description | CLI |\n`;
      content += `|-------|---------|-------------|-----|\n`;
      
      for (const skill of catData.skills) {
        const cliBadge = skill.hasCLI ? '✅' : '❌';
        const version = skill.version || '-';
        const desc = skill.description ? skill.description.substring(0, 50) + '...' : '-';
        content += `| **${skill.name}** | ${version} | ${desc} | ${cliBadge} |\n`;
      }
      
      content += '\n';
    }

    // Quick Commands section
    content += `---\n\n## 🚀 Quick Commands\n\n`;
    content += `\`\`\`bash\n`;
    content += `# Scan skills\nskill-index-manager scan\n\n`;
    content += `# Update index\nskill-index-manager update\n\n`;
    content += `# List skills\nskill-index-manager list\n\n`;
    content += `# Search skills\nskill-index-manager search <keyword>\n\n`;
    content += `# Validate index\nskill-index-manager validate\n`;
    content += `\`\`\`\n`;

    fs.writeFileSync(path.join(outputPath, 'SKILLS_INDEX.md'), content);
  }

  /**
   * Generate QUICK_REFERENCE.md file
   * @param {SkillMetadata[]} skills - Array of skill metadata
   * @param {string} outputPath - Output directory path
   */
  generateQuickReference(skills, outputPath) {
    const categories = this.groupByCategory(skills);
    
    let content = `# ⚡ Skills Quick Reference\n\n`;
    content += `> ${skills.length} skills | Last updated: ${new Date().toISOString().split('T')[0]}\n\n---\n\n`;

    for (const [catId, catData] of Object.entries(categories)) {
      content += `## ${catData.name} (${catData.skills.length})\n\n`;
      
      for (const skill of catData.skills) {
        content += `**${skill.name}**\n`;
        content += `- ${skill.description ? skill.description.substring(0, 80) + '...' : 'No description'}\n`;
        if (skill.hasCLI) {
          content += `- CLI: ✅\n`;
        }
        content += '\n';
      }
      
      content += '---\n\n';
    }

    fs.writeFileSync(path.join(outputPath, 'QUICK_REFERENCE.md'), content);
  }

  /**
   * Generate skills.json file
   * @param {SkillMetadata[]} skills - Array of skill metadata
   * @param {string} outputPath - Output directory path
   */
  generateSkillsJson(skills, outputPath) {
    const categories = this.groupByCategory(skills);
    
    const data = {
      metadata: {
        version: '1.0.0',
        generated_at: new Date().toISOString(),
        total_skills: skills.length
      },
      categories: Object.entries(categories).map(([id, data]) => ({
        id: id,
        name: data.name,
        count: data.skills.length,
        skills: data.skills.map(s => ({
          name: s.name,
          version: s.version,
          description: s.description,
          author: s.author,
          keywords: s.keywords,
          hasCLI: s.hasCLI,
          entryPoint: s.entryPoint
        }))
      })),
      quick_commands: {
        scan: 'skill-index-manager scan',
        update: 'skill-index-manager update',
        list: 'skill-index-manager list',
        search: 'skill-index-manager search <keyword>',
        validate: 'skill-index-manager validate'
      }
    };

    fs.writeFileSync(
      path.join(outputPath, 'skills.json'),
      JSON.stringify(data, null, 2)
    );
  }

  /**
   * Group skills by category
   * @param {SkillMetadata[]} skills - Array of skill metadata
   * @returns {Object} Grouped skills
   */
  groupByCategory(skills) {
    const categoryNames = {
      '01_core': 'Core Infrastructure',
      '02_memory': 'Memory Management',
      '03_notion': 'Notion Ecosystem',
      '04_task_workflow': 'Task Workflow',
      '05_document': 'Document Processing',
      '06_security': 'Security',
      '07_publishing': 'Publishing & Distribution'
    };

    const grouped = {};
    
    for (const skill of skills) {
      const catId = skill.category || '01_core';
      if (!grouped[catId]) {
        grouped[catId] = {
          name: categoryNames[catId] || catId,
          skills: []
        };
      }
      grouped[catId].skills.push(skill);
    }

    // Sort categories by ID
    const sorted = {};
    Object.keys(grouped).sort().forEach(key => {
      sorted[key] = grouped[key];
    });

    return sorted;
  }
}

module.exports = { IndexGenerator };
