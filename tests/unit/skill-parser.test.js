const { SkillParser } = require('../../lib/skill-parser');
const fs = require('fs');
const path = require('path');
const os = require('os');

describe('SkillParser', () => {
  let testDir;
  let parser;

  beforeEach(() => {
    testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'parser-test-'));
    parser = new SkillParser();
  });

  afterEach(() => {
    fs.rmSync(testDir, { recursive: true, force: true });
  });

  describe('parse', () => {
    test('PARSE-001: Parse complete metadata', () => {
      const content = `---
name: skill-security-auditor
version: 2.0.0
description: Advanced security auditing tool
author: Charpup
keywords: [security, audit, yara]
---

# Skill Security Auditor

This is a security tool.
`;
      const filePath = path.join(testDir, 'SKILL.md');
      fs.writeFileSync(filePath, content);

      const result = parser.parse(filePath);

      expect(result.name).toBe('skill-security-auditor');
      expect(result.version).toBe('2.0.0');
      expect(result.description).toBe('Advanced security auditing tool');
      expect(result.author).toBe('Charpup');
      expect(result.keywords).toEqual(['security', 'audit', 'yara']);
    });

    test('PARSE-002: Parse minimal metadata', () => {
      const content = `---
name: test-skill
---

# Test Skill
`;
      const filePath = path.join(testDir, 'SKILL.md');
      fs.writeFileSync(filePath, content);

      const result = parser.parse(filePath);

      expect(result.name).toBe('test-skill');
      expect(result.sourcePath).toBe(filePath);
    });

    test('handles missing frontmatter gracefully', () => {
      const content = `# Just Content

No frontmatter here.
`;
      // Create a path that contains 'skills' to properly extract name
      const skillDir = path.join(testDir, 'skills', 'my-test-skill');
      fs.mkdirSync(skillDir, { recursive: true });
      const filePath = path.join(skillDir, 'README.md');
      fs.writeFileSync(filePath, content);

      const result = parser.parse(filePath);

      expect(result.name).toBe('my-test-skill');
      expect(result.description).toBe('');
    });
  });

  describe('extractFrontmatter', () => {
    test('PARSE-003: Extract valid frontmatter', () => {
      const content = `---
name: test
version: 1.0.0
---
# Content`;

      const result = parser.extractFrontmatter(content);

      expect(result).toContain('name: test');
      expect(result).toContain('version: 1.0.0');
    });

    test('PARSE-004: Handle no frontmatter', () => {
      const content = '# Just content\n\nNo frontmatter.';

      const result = parser.extractFrontmatter(content);

      expect(result).toBeNull();
    });
  });

  describe('detectCategory', () => {
    test('CAT-001: Detect security category', () => {
      const metadata = {
        name: 'test-skill',
        keywords: ['security', 'audit'],
        description: 'A security tool'
      };

      const result = parser.detectCategory(metadata);

      expect(result).toBe('06_security');
    });

    test('CAT-002: Detect memory category', () => {
      const metadata = {
        name: 'elite-longterm-memory',
        keywords: [],
        description: 'Memory system'
      };

      const result = parser.detectCategory(metadata);

      expect(result).toBe('02_memory');
    });

    test('CAT-003: Default to core', () => {
      const metadata = {
        name: 'unknown-skill',
        keywords: [],
        description: 'Some skill'
      };

      const result = parser.detectCategory(metadata);

      expect(result).toBe('01_core');
    });

    test('detects notion category', () => {
      const metadata = {
        name: 'notion-tool',
        keywords: ['notion'],
        description: 'Notion integration'
      };

      const result = parser.detectCategory(metadata);

      expect(result).toBe('03_notion');
    });

    test('detects task workflow category', () => {
      const metadata = {
        name: 'task-manager',
        keywords: ['task', 'workflow'],
        description: 'Task management'
      };

      const result = parser.detectCategory(metadata);

      expect(result).toBe('04_task_workflow');
    });
  });
});
