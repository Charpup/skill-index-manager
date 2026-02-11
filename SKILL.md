---
name: skill-index-manager
version: 1.0.0
description: Automated OpenClaw skills index management system. Scans, parses, and regenerates all skill index files including markdown catalogs, JSON indices, and category-organized symbolic links.
author: Galatea
keywords: [skills, index, management, automation, catalog]
openclaw_version: ">=2026.2.0"
---

# Skill Index Manager

**Purpose**: Automate the management of OpenClaw skills index. This skill scans the `workspace/skills/` directory, parses skill metadata, and regenerates all index files.

## Quick Start

```bash
# Install dependencies
npm install

# Scan skills directory
node bin/skill-index-manager.js scan

# Generate/update all index files
node bin/skill-index-manager.js update

# List all skills
node bin/skill-index-manager.js list
```

## Commands

| Command | Description | Example |
|---------|-------------|---------|
| `scan` | Scan and list all skills | `skill-index-manager scan` |
| `update` | Regenerate all index files | `skill-index-manager update` |
| `list` | List skills with metadata | `skill-index-manager list --format table` |
| `search` | Search by keyword | `skill-index-manager search memory` |
| `validate` | Check index integrity | `skill-index-manager validate` |
| `init` | Initialize directory structure | `skill-index-manager init` |

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Skill Index Manager                    │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐ │
│  │   Scanner   │  │   Parser    │  │    Generator    │ │
│  │             │  │             │  │                 │ │
│  │ Scan skills/│  │ Parse YAML  │  │ Generate index  │ │
│  │ directory   │  │ frontmatter │  │ files           │ │
│  └──────┬──────┘  └──────┬──────┘  └────────┬────────┘ │
│         │                │                   │          │
│         └────────────────┼───────────────────┘          │
│                          ▼                              │
│                 ┌─────────────────┐                     │
│                 │ CategoryManager │                     │
│                 │                 │                     │
│                 │ Manage symlinks │                     │
│                 │ by_category/    │                     │
│                 └─────────────────┘                     │
└─────────────────────────────────────────────────────────┘
```

## Generated Output

```
03_system/skills_index/
├── SKILLS_INDEX.md        # Detailed catalog
├── QUICK_REFERENCE.md     # Quick reference
├── skills.json            # Machine-readable
├── skill                  # CLI launcher
└── by_category/
    ├── 01_core/
    ├── 02_memory/
    ├── 03_notion/
    ├── 04_task_workflow/
    ├── 05_document/
    ├── 06_security/
    └── 07_publishing/
```

## Configuration

Default paths (configurable via options):
- Skills directory: `/root/.openclaw/workspace/skills`
- Output directory: `/root/.openclaw/workspace/03_system/skills_index`

## Testing

```bash
npm test                    # Run all tests
npm run test:unit          # Unit tests only
npm run test:coverage      # With coverage report
```

## Development

This skill follows the TDD+SDD methodology:
- **SPEC.yaml**: Behavior specification
- **Tests**: Unit, integration, acceptance
- **Implementation**: Modular architecture

## Cron Setup

Monthly automated update:

```json
{
  "name": "skill-index-monthly",
  "schedule": "0 0 1 * *",
  "command": "node bin/skill-index-manager.js update"
}
```

## License

MIT
