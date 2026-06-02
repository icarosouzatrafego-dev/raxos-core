# Brownfield Compatibility Checklist

> Story RAXOS-DIFF-4.3.2: Checklist formal de compatibilidade retroativa

## Pre-Migration Compatibility Check

### 1. Source Control Status
- [ ] All changes committed to version control
- [ ] Working branch created from main/master
- [ ] Remote backup verified (push before migration)

### 2. Existing Configuration Preservation
- [ ] `.env` files backed up (never overwritten by RAXOS)
- [ ] `package.json` scripts preserved
- [ ] Existing linting config (.eslintrc, .prettierrc) detected
- [ ] CI/CD workflows (.github/workflows) inventoried

### 3. Dependency Compatibility
- [ ] Node.js version compatible (>=18)
- [ ] No conflicting global dependencies
- [ ] Lock file (package-lock.json/yarn.lock) preserved

### 4. Directory Structure Analysis
- [ ] `docs/` directory status checked (empty/existing)
- [ ] `.raxos-core/` not present (fresh install)
- [ ] No naming conflicts with RAXOS directories

## During Migration Checks

### 5. Non-Destructive Operations
- [ ] RAXOS creates new files, never overwrites existing
- [ ] Merge conflicts surfaced for user decision
- [ ] Original files preserved with `.backup` if conflict

### 6. Configuration Merge Strategy
- [ ] Existing `.gitignore` entries preserved + RAXOS entries added
- [ ] TypeScript config extended (not replaced) if existing
- [ ] ESLint rules merged (not overwritten)

### 7. Rollback Points
- [ ] Pre-migration commit hash recorded
- [ ] RAXOS files clearly identified (can be removed cleanly)
- [ ] No modifications to existing source code during install

## Post-Migration Validation

### 8. Existing Functionality
- [ ] `npm test` passes (if tests existed before)
- [ ] `npm run build` succeeds (if build existed)
- [ ] Application starts normally

### 9. RAXOS Integration
- [ ] `npx raxos-core doctor` reports healthy
- [ ] Agent activation works (@desenvolvedor, @arquiteto, etc.)
- [ ] Existing docs not duplicated

### 10. Rollback Verification
- [ ] `git diff HEAD~1` shows only RAXOS additions
- [ ] `git checkout HEAD~1 -- .` would restore pre-RAXOS state
- [ ] No orphaned RAXOS processes or files

---

## Compatibility Matrix

| Existing Config | RAXOS Behavior | User Action Required |
|-----------------|---------------|---------------------|
| `.eslintrc.*` | Detect + preserve | None |
| `.prettierrc.*` | Detect + preserve | None |
| `tsconfig.json` | Extend (not replace) | Review extends |
| `jest.config.*` | Detect + preserve | None |
| `docs/*.md` | Skip (don't overwrite) | Manual merge if needed |
| `.github/workflows/*` | Inventory only | User decides integration |
| `package.json` scripts | Preserve all | None |

## Rollback Procedure

If migration fails or is unwanted:

```bash
# Option 1: Full rollback to pre-migration state
git checkout HEAD~1 -- .

# Option 2: Remove only RAXOS files
rm -rf .raxos-core/
rm -rf docs/architecture/ docs/prd/ docs/stories/
# Review and revert .gitignore RAXOS entries

# Option 3: Soft rollback (keep docs, remove runtime)
rm -rf .raxos-core/
```

---

## Checklist Usage

**Pre-Migration:**
```bash
# Run compatibility check
npx raxos-core doctor --pre-migration
```

**Post-Migration:**
```bash
# Validate migration
npx raxos-core doctor
npm test  # if tests exist
npm run build  # if build exists
```

---

*RAXOS Brownfield Compatibility Checklist v1.0*
*Story RAXOS-DIFF-4.3.2*
