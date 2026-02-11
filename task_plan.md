# Task Plan: skill-index-manager Skill Development

**Created**: 2026-02-12 02:00  
**Method**: planning-with-files + tdd-sdd-skill  
**Status**: 🟡 Phase 1 - Planning

---

## Overview

Develop a production-grade skill that automates the management of the OpenClaw skills index. This skill will scan, parse, and regenerate all index files for skills in the workspace.

---

## Phase Breakdown

### Phase 1: Planning & Research (Current)
- [x] Create task_plan.md
- [ ] Create findings.md with research
- [ ] Analyze existing skills for patterns
- [ ] Define architecture and interfaces

### Phase 2: SDD Specification
- [ ] Write SPEC.yaml
- [ ] Define interfaces: SkillScanner, SkillParser, IndexGenerator
- [ ] Define method contracts
- [ ] Define test scenarios and acceptance criteria

### Phase 3: TDD Implementation
- [ ] Use tdd-sdd-skill to scaffold project
- [ ] Generate test stubs from SPEC.yaml
- [ ] Implement core modules
- [ ] All tests pass (target: 100%)

### Phase 4: GitHub Repository
- [ ] Create GitHub repo: skill-index-manager
- [ ] Push complete code
- [ ] Add comprehensive README.md

### Phase 5: Cron Configuration
- [ ] Create monthly cron job (1st day, 00:00 CST)
- [ ] Configure via OpenClaw cron API

---

## Architecture Design

### Core Modules

```
skill-index-manager/
├── lib/
│   ├── skill-scanner.js      # Scan skills directory
│   ├── skill-parser.js       # Parse SKILL.md metadata
│   ├── index-generator.js    # Generate index files
│   └── category-manager.js   # Manage by_category/ links
├── bin/
│   └── skill-index-manager.js # CLI entry
├── config/
│   └── default-config.json   # Default configuration
├── templates/
│   ├── skills-index.md.hbs   # SKILLS_INDEX template
│   ├── quick-ref.md.hbs      # QUICK_REFERENCE template
│   └── skills.json.hbs       # skills.json template
├── tests/
│   ├── unit/
│   ├── integration/
│   └── acceptance/
├── SKILL.md
├── SPEC.yaml
└── README.md
```

### Data Flow

```
skills/
├── skill-a/SKILL.md ──┐
├── skill-b/SKILL.md ──┼──→ SkillScanner ──→ SkillParser ──→ IndexGenerator
├── skill-c/README.md ─┘                           ↓
                                              index files
                                                   ↓
                                          03_system/skills_index/
```

### CLI Commands

| Command | Description |
|---------|-------------|
| `scan` | Scan skills directory and show stats |
| `update` | Regenerate all index files |
| `list` | List all skills with metadata |
| `search <keyword>` | Search skills by keyword |
| `validate` | Validate index integrity |
| `init` | Initialize skills_index directory |

---

## Key Features

1. **Auto-Scanning**: Discover all skills in workspace/skills/
2. **Metadata Parsing**: Extract info from SKILL.md frontmatter
3. **Multi-Format Output**: Generate .md, .json files
4. **Category Management**: Auto-create symbolic links
5. **Incremental Updates**: Only update changed skills
6. **Validation**: Check index integrity

---

## Research Items

1. How do existing skills structure their SKILL.md?
2. What metadata fields are common across skills?
3. How to parse YAML frontmatter in Node.js?
4. What's the best template engine for markdown generation?

---

## Progress Log

| Time | Phase | Event |
|------|-------|-------|
| 02:00 | Phase 1 | Task plan created |
