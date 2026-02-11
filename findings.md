# Findings: skill-index-manager Research

**Date**: 2026-02-12  
**Researcher**: Galatea  
**Purpose**: Analyze existing skill structures for skill-index-manager development

---

## 1. SKILL.md Structure Analysis

### Common Fields (YAML Frontmatter)

After analyzing 15 skills, the common metadata fields are:

| Field | Frequency | Example |
|-------|-----------|---------|
| `name` | 100% | `skill-security-auditor` |
| `version` | 80% | `2.0.0` |
| `description` | 100% | Long description text |
| `author` | 60% | `Galatea`, `Charpup` |
| `keywords` | 40% | `[security, audit, yara]` |
| `metadata.openclaw.requires.env` | 40% | `["OPENAI_API_KEY"]` |
| `metadata.openclaw.requires.bins` | 20% | `["python3"]` |

### YAML Frontmatter Examples

**Example 1: skill-security-auditor**
```yaml
---
name: skill-security-auditor
description: Advanced security auditing tool...
author: Charpup
version: "2.0.0"
openclaw_version: ">=2026.2.0"
tags: [security, audit, yara, llm, cisco-scanner]
---
```

**Example 2: galatea-memory**
```yaml
---
name: galatea-memory
version: 1.0.0
description: "Galatea 记忆管理增强系统..."
author: Galatea
keywords: [memory, galatea, checkpoint, hierarchy, key-info, cache]
---
```

**Example 3: marker-pdf-ocr**
```yaml
---
name: marker-pdf-ocr
description: Convert PDF to Markdown...
user-invocable: true
metadata:
  openclaw:
    requires:
      env: ["MARKER_API_KEY"]
      bins: ["python3"]
---
```

---

## 2. Skill Categories

Current categorization in `03_system/skills_index/`:

| Category | Skills | Pattern |
|----------|--------|---------|
| Core | clawddocs, openclaw-config-validator, openclaw-docs-rag | Infrastructure, docs, validation |
| Memory | elite-longterm-memory, galatea-memory | Persistence, caching |
| Notion | notion-mcp-wrapper, notion-md-converter | Notion integration |
| Task Workflow | task-workflow, task-workflow-v3, tdd-sdd-skill | Scheduling, development |
| Document | marker-pdf-ocr | File processing |
| Security | skill-security-auditor | Auditing, scanning |
| Publishing | clawhub-publisher, workspace-archiver, workspace-archiver-v2 | Distribution |

**Category Detection Rules**:
- Keywords containing "memory" → Memory
- Keywords containing "notion" → Notion
- Keywords containing "task", "workflow", "tdd", "sdd" → Task Workflow
- Keywords containing "pdf", "ocr", "document" → Document
- Keywords containing "security", "audit" → Security
- Keywords containing "publish", "clawhub", "archive" → Publishing
- Default → Core

---

## 3. Technical Stack Decisions

### Language: Node.js
**Rationale**:
- Consistent with workspace-archiver-v2
- Native fs/path handling
- Good YAML parsing libraries
- Template engines available

### Dependencies

| Package | Purpose |
|---------|---------|
| `js-yaml` | Parse YAML frontmatter |
| `handlebars` | Template engine for markdown |
| `commander` | CLI framework |
| `chalk` | Terminal colors |
| `glob` | File pattern matching |

### Template Strategy

Use Handlebars for generating index files:
- `SKILLS_INDEX.md` - Complex layout with tables
- `QUICK_REFERENCE.md` - Simple card layout
- `skills.json` - JSON structure (no template needed)

---

## 4. Index File Specifications

### skills.json Structure

```json
{
  "metadata": {
    "version": "1.0.0",
    "generated_at": "ISO-8601 timestamp",
    "total_skills": 15
  },
  "categories": [
    {
      "id": "core",
      "name": "Core Infrastructure",
      "skills": [...]
    }
  ]
}
```

### Symbolic Link Management

**Creation**:
```javascript
fs.symlinkSync(
  `../../../skills/${skillName}`,
  `by_category/${category}/${skillName}`
);
```

**Validation**:
- Check if target exists
- Check if link is valid
- Recreate if broken

---

## 5. Implementation Notes

### Skill Parsing Algorithm

```javascript
function parseSkill(skillPath) {
  // 1. Find metadata file (SKILL.md or README.md)
  const metadataFile = findMetadataFile(skillPath);
  
  // 2. Read and extract YAML frontmatter
  const content = fs.readFileSync(metadataFile, 'utf8');
  const frontmatter = extractFrontmatter(content);
  
  // 3. Parse YAML
  const metadata = yaml.load(frontmatter);
  
  // 4. Enrich with computed fields
  return {
    ...metadata,
    path: skillPath,
    category: detectCategory(metadata),
    hasCLI: checkCLI(skillPath),
    entryPoint: findEntryPoint(skillPath)
  };
}
```

### Incremental Update Strategy

1. Calculate hash of each skill's metadata
2. Store hash in `.skill-index-cache.json`
3. On update, compare hashes
4. Only regenerate if changed

---

## 6. Testing Strategy

### Unit Tests
- `skill-scanner.test.js`: Test directory scanning
- `skill-parser.test.js`: Test YAML parsing
- `index-generator.test.js`: Test file generation
- `category-manager.test.js`: Test symlink management

### Integration Tests
- End-to-end index generation
- CLI command testing
- Configuration loading

### Acceptance Tests
- Generated files match expected format
- All 15 existing skills parse correctly
- Symbolic links work correctly

---

## 7. References

### Existing Skills for Reference
- `workspace-archiver-v2`: Similar structure (Node.js, modular)
- `skill-security-auditor`: Good example of SKILL.md
- `notion-mcp-wrapper`: Good CLI structure

### Documentation
- `03_system/skills_index/`: Current manual index
- `skills/tdd-sdd-skill/README.md`: TDD+SDD methodology

---

## Next Steps

1. ✅ Research complete
2. 🟡 Write SPEC.yaml (Phase 2)
3. ⏳ Initialize project with tdd-sdd-skill
4. ⏳ Implement and test

---

*Research complete. Ready for SDD specification.*
