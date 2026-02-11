const { SkillScanner } = require('../../lib/skill-scanner');
const fs = require('fs');
const path = require('path');
const os = require('os');

describe('SkillScanner', () => {
  let testDir;
  let scanner;

  beforeEach(() => {
    testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-test-'));
    scanner = new SkillScanner({ skillsPath: testDir });
  });

  afterEach(() => {
    fs.rmSync(testDir, { recursive: true, force: true });
  });

  describe('scan', () => {
    test('SCAN-001: Scan with default options finds skills', () => {
      // Create test skills
      fs.mkdirSync(path.join(testDir, 'skill-a'));
      fs.writeFileSync(path.join(testDir, 'skill-a', 'SKILL.md'), '---\nname: skill-a\n---\n');
      
      fs.mkdirSync(path.join(testDir, 'skill-b'));
      fs.writeFileSync(path.join(testDir, 'skill-b', 'README.md'), '# Skill B\n');

      const result = scanner.scan();

      expect(result.skills).toHaveLength(2);
      expect(result.count).toBe(2);
      expect(result.skills[0].name).toBe('skill-a');
      expect(result.skills[1].name).toBe('skill-b');
    });

    test('SCAN-002: Scan with specific path', () => {
      fs.mkdirSync(path.join(testDir, 'skill-a'));
      fs.writeFileSync(path.join(testDir, 'skill-a', 'SKILL.md'), '---\nname: skill-a\n---\n');

      const result = scanner.scan({ path: testDir });

      expect(result.path).toBe(testDir);
      expect(result.skills).toHaveLength(1);
    });

    test('ignores directories without metadata', () => {
      fs.mkdirSync(path.join(testDir, 'no-metadata'));
      fs.mkdirSync(path.join(testDir, 'has-metadata'));
      fs.writeFileSync(path.join(testDir, 'has-metadata', 'SKILL.md'), '---\nname: has-metadata\n---\n');

      const result = scanner.scan();

      expect(result.skills).toHaveLength(1);
      expect(result.skills[0].name).toBe('has-metadata');
    });
  });

  describe('getSkillMetadataPath', () => {
    test('SCAN-003: Find SKILL.md', () => {
      fs.mkdirSync(path.join(testDir, 'skill-a'));
      fs.writeFileSync(path.join(testDir, 'skill-a', 'SKILL.md'), '---\nname: skill-a\n---\n');

      const result = scanner.getSkillMetadataPath(path.join(testDir, 'skill-a'));

      expect(result).toMatch(/SKILL\.md$/);
    });

    test('SCAN-004: Fallback to README.md', () => {
      fs.mkdirSync(path.join(testDir, 'skill-b'));
      fs.writeFileSync(path.join(testDir, 'skill-b', 'README.md'), '# Skill B\n');

      const result = scanner.getSkillMetadataPath(path.join(testDir, 'skill-b'));

      expect(result).toMatch(/README\.md$/);
    });

    test('returns null if no metadata found', () => {
      fs.mkdirSync(path.join(testDir, 'no-metadata'));

      const result = scanner.getSkillMetadataPath(path.join(testDir, 'no-metadata'));

      expect(result).toBeNull();
    });
  });
});
