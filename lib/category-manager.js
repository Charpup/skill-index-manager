const fs = require('fs');
const path = require('path');

/**
 * CategoryManager - Manages by_category/ directory with symbolic links
 */
class CategoryManager {
  constructor(options = {}) {
    this.categories = options.categories || [
      '01_core',
      '02_memory',
      '03_notion',
      '04_task_workflow',
      '05_document',
      '06_security',
      '07_publishing'
    ];
  }

  /**
   * Create category directory structure
   * @param {string} basePath - Base path for categories
   */
  createCategoryStructure(basePath) {
    for (const category of this.categories) {
      const catPath = path.join(basePath, 'by_category', category);
      if (!fs.existsSync(catPath)) {
        fs.mkdirSync(catPath, { recursive: true });
      }
    }
  }

  /**
   * Create symbolic link for skill in category directory
   * @param {string} skillPath - Relative path to skill from base
   * @param {string} category - Category ID
   * @param {string} basePath - Base path
   * @returns {boolean}
   */
  createSymlink(skillPath, category, basePath) {
    try {
      const skillName = path.basename(skillPath);
      const linkPath = path.join(basePath, 'by_category', category, skillName);
      const targetPath = path.relative(
        path.dirname(linkPath),
        skillPath
      );

      // Remove existing link if broken
      if (fs.existsSync(linkPath)) {
        const stats = fs.lstatSync(linkPath);
        if (stats.isSymbolicLink()) {
          fs.unlinkSync(linkPath);
        }
      }

      // Create symlink
      fs.symlinkSync(targetPath, linkPath);
      return true;
    } catch (e) {
      console.error(`Failed to create symlink for ${skillPath}:`, e.message);
      return false;
    }
  }

  /**
   * Validate all symlinks in category directories
   * @param {string} basePath - Base path
   * @returns {ValidationResult}
   */
  validateSymlinks(basePath) {
    const valid = [];
    const broken = [];

    for (const category of this.categories) {
      const catPath = path.join(basePath, 'by_category', category);
      
      if (!fs.existsSync(catPath)) {
        continue;
      }

      const entries = fs.readdirSync(catPath, { withFileTypes: true });
      
      for (const entry of entries) {
        if (entry.isSymbolicLink()) {
          const linkPath = path.join(catPath, entry.name);
          try {
            const target = fs.readlinkSync(linkPath);
            const resolvedPath = path.resolve(path.dirname(linkPath), target);
            
            if (fs.existsSync(resolvedPath)) {
              valid.push({ name: entry.name, category, target });
            } else {
              broken.push({ name: entry.name, category, target });
            }
          } catch (e) {
            broken.push({ name: entry.name, category, error: e.message });
          }
        }
      }
    }

    return { valid, broken, total: valid.length + broken.length };
  }

  /**
   * Remove orphaned symlinks
   * @param {string} basePath - Base path
   * @param {string[]} validSkills - List of valid skill names
   * @returns {number} Count of removed links
   */
  cleanOrphanedLinks(basePath, validSkills) {
    let removed = 0;

    for (const category of this.categories) {
      const catPath = path.join(basePath, 'by_category', category);
      
      if (!fs.existsSync(catPath)) {
        continue;
      }

      const entries = fs.readdirSync(catPath, { withFileTypes: true });
      
      for (const entry of entries) {
        if (entry.isSymbolicLink()) {
          const linkPath = path.join(catPath, entry.name);
          
          // Check if skill is still valid
          if (!validSkills.includes(entry.name)) {
            fs.unlinkSync(linkPath);
            removed++;
          }
        }
      }
    }

    return removed;
  }

  /**
   * Update all category symlinks based on skills metadata
   * @param {SkillMetadata[]} skills - Array of skill metadata
   * @param {string} basePath - Base path
   * @param {string} skillsBasePath - Base path for skills
   */
  updateAllSymlinks(skills, basePath, skillsBasePath) {
    // Create structure
    this.createCategoryStructure(basePath);

    // Create/update symlinks
    for (const skill of skills) {
      const relativePath = path.relative(
        path.join(basePath, 'by_category', skill.category),
        path.join(skillsBasePath, skill.name)
      );
      
      this.createSymlink(
        path.join(skillsBasePath, skill.name),
        skill.category,
        basePath
      );
    }

    // Clean orphaned
    const skillNames = skills.map(s => s.name);
    const removed = this.cleanOrphanedLinks(basePath, skillNames);

    return {
      created: skills.length,
      removed
    };
  }
}

module.exports = { CategoryManager };
