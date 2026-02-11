const fs = require('fs');
const path = require('path');
const glob = require('glob');

/**
 * SkillScanner - Scans workspace/skills/ directory to discover all skills
 */
class SkillScanner {
  constructor(options = {}) {
    this.skillsPath = options.skillsPath || '/root/.openclaw/workspace/skills';
  }

  /**
   * Scan skills directory and return list of discovered skills
   * @param {Object} options - Scan options
   * @returns {SkillScanResult}
   */
  scan(options = {}) {
    const skillsPath = options.path || this.skillsPath;
    
    // Find all directories in skills path
    const entries = fs.readdirSync(skillsPath, { withFileTypes: true });
    const skills = [];

    for (const entry of entries) {
      if (entry.isDirectory()) {
        const skillPath = path.join(skillsPath, entry.name);
        const metadataPath = this.getSkillMetadataPath(skillPath);
        
        if (metadataPath) {
          skills.push({
            name: entry.name,
            path: skillPath,
            metadataPath: metadataPath,
            relativePath: path.relative(skillsPath, skillPath)
          });
        }
      }
    }

    return {
      skills: skills.sort((a, b) => a.name.localeCompare(b.name)),
      count: skills.length,
      path: skillsPath
    };
  }

  /**
   * Find metadata file (SKILL.md or README.md) for a skill
   * @param {string} skillPath - Path to skill directory
   * @returns {string|null} Path to metadata file or null
   */
  getSkillMetadataPath(skillPath) {
    const skillMdPath = path.join(skillPath, 'SKILL.md');
    const readmePath = path.join(skillPath, 'README.md');

    if (fs.existsSync(skillMdPath)) {
      return skillMdPath;
    }
    
    if (fs.existsSync(readmePath)) {
      return readmePath;
    }

    return null;
  }

  /**
   * Check if a skill has a CLI binary
   * @param {string} skillPath - Path to skill directory
   * @returns {boolean}
   */
  hasCLI(skillPath) {
    const binPath = path.join(skillPath, 'bin');
    if (!fs.existsSync(binPath)) {
      return false;
    }
    
    const entries = fs.readdirSync(binPath, { withFileTypes: true });
    return entries.some(entry => entry.isFile());
  }
}

module.exports = { SkillScanner };
