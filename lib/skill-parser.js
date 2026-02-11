const fs = require('fs');
const yaml = require('js-yaml');

/**
 * SkillParser - Parses skill metadata from YAML frontmatter
 */
class SkillParser {
  constructor(options = {}) {
    this.categoryRules = options.categoryRules || {
      memory: ['memory', 'cache', 'checkpoint'],
      notion: ['notion'],
      task_workflow: ['task', 'workflow', 'tdd', 'sdd'],
      document: ['pdf', 'ocr', 'document', 'markdown'],
      security: ['security', 'audit', 'scan'],
      publishing: ['publish', 'clawhub', 'archive'],
      core: []
    };
  }

  /**
   * Parse SKILL.md and extract metadata
   * @param {string} metadataPath - Path to metadata file
   * @returns {SkillMetadata}
   */
  parse(metadataPath) {
    const content = fs.readFileSync(metadataPath, 'utf8');
    const frontmatter = this.extractFrontmatter(content);
    
    let metadata = {
      name: '',
      version: null,
      description: '',
      author: null,
      keywords: [],
      entryPoint: null,
      hasCLI: false,
      sourcePath: metadataPath
    };

    if (frontmatter) {
      try {
        const parsed = yaml.load(frontmatter);
        metadata = {
          ...metadata,
          name: parsed.name || this.extractNameFromPath(metadataPath),
          version: parsed.version || null,
          description: parsed.description || '',
          author: parsed.author || null,
          keywords: parsed.keywords || [],
          openclaw_version: parsed.openclaw_version || null
        };
      } catch (e) {
        // If YAML parsing fails, use defaults
        metadata.name = this.extractNameFromPath(metadataPath);
      }
    } else {
      metadata.name = this.extractNameFromPath(metadataPath);
    }

    // Detect category
    metadata.category = this.detectCategory(metadata);
    
    // Detect CLI
    const skillDir = metadataPath.replace(/\/(SKILL|README)\.md$/, '');
    metadata.hasCLI = this.checkCLI(skillDir);
    metadata.entryPoint = this.findEntryPoint(metadataPath);

    return metadata;
  }

  /**
   * Extract YAML frontmatter from markdown content
   * @param {string} content - Markdown content
   * @returns {string|null} Frontmatter text or null
   */
  extractFrontmatter(content) {
    const match = content.match(/^---\s*\n([\s\S]*?)\n---\s*\n/);
    return match ? match[1] : null;
  }

  /**
   * Auto-detect skill category based on metadata
   * @param {SkillMetadata} metadata - Skill metadata
   * @returns {string} Category name
   */
  detectCategory(metadata) {
    const textToCheck = [
      metadata.name,
      metadata.description,
      ...(metadata.keywords || [])
    ].join(' ').toLowerCase();

    const categoryMap = {
      memory: '02_memory',
      notion: '03_notion',
      task_workflow: '04_task_workflow',
      document: '05_document',
      security: '06_security',
      publishing: '07_publishing',
      core: '01_core'
    };

    for (const [category, keywords] of Object.entries(this.categoryRules)) {
      if (category === 'core') continue;
      
      for (const keyword of keywords) {
        if (textToCheck.includes(keyword.toLowerCase())) {
          return categoryMap[category];
        }
      }
    }

    return categoryMap.core;
  }

  /**
   * Extract skill name from file path
   * @param {string} metadataPath - Path to metadata file
   * @returns {string} Skill name
   */
  extractNameFromPath(metadataPath) {
    const parts = metadataPath.split('/');
    const skillsIndex = parts.indexOf('skills');
    if (skillsIndex >= 0 && parts[skillsIndex + 1]) {
      return parts[skillsIndex + 1];
    }
    return 'unknown-skill';
  }

  /**
   * Check if skill has CLI binary
   * @param {string} skillDir - Skill directory path
   * @returns {boolean}
   */
  checkCLI(skillDir) {
    const fs = require('fs');
    const path = require('path');
    const binPath = path.join(skillDir, 'bin');
    
    if (!fs.existsSync(binPath)) {
      return false;
    }
    
    try {
      const entries = fs.readdirSync(binPath, { withFileTypes: true });
      return entries.some(entry => entry.isFile());
    } catch (e) {
      return false;
    }
  }

  /**
   * Find entry point for skill
   * @param {string} metadataPath - Path to metadata file
   * @returns {string|null}
   */
  findEntryPoint(metadataPath) {
    const skillDir = metadataPath.replace(/\/(SKILL|README)\.md$/, '');
    const fs = require('fs');
    const path = require('path');
    
    // Check for CLI binary
    const binPath = path.join(skillDir, 'bin');
    if (fs.existsSync(binPath)) {
      const entries = fs.readdirSync(binPath);
      if (entries.length > 0) {
        return `bin/${entries[0]}`;
      }
    }
    
    // Check for lib/index.js or similar
    const libPath = path.join(skillDir, 'lib');
    if (fs.existsSync(libPath)) {
      const entries = fs.readdirSync(libPath);
      if (entries.includes('index.js')) {
        return 'lib/index.js';
      }
    }
    
    return null;
  }
}

module.exports = { SkillParser };
