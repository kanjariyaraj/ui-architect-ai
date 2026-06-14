# Security Audit Report

## Audit Metadata
- **Audit Date:** June 13, 2026
- **Scope:** Entire monorepo (all source, config, docs, data files)
- **Methodology:** Manual code review + git history scan
- **Tools Used:** Manual inspection

---

## ISSUE 1: Live Database Credentials in .env (CRITICAL)

**File:** `.env`
**Severity:** 🔴 CRITICAL
**Risk:** Database takeover, data breach, resource hijacking
**Details:** The `.env` file contains a live PostgreSQL connection string:
```
DATABASE_URL="postgresql://dproject_on1h_user:NQbpC2fO5P9y8bIExUkdRKolcYFtQI82@dpg-d8ltoaugvqtc73cenupg-a/dproject_on1h"
```
This exposes:
- Database username and password
- Host and port information
- Database name

**Status:** Currently tracked in git (`.env` is NOT in `.gitignore` — although `.gitignore` lists `.env`, the file was committed before gitignore rules were in effect)

**Fix:**
```bash
# 1. Remove from git tracking (without deleting the file)
git rm --cached ".env"

# 2. Create .env.example with placeholder values
cat > .env.example << 'EOF'
DATABASE_URL="postgresql://user:password@localhost:5432/ui_architect_db"
EOF

# 3. Add .env to .gitignore (already present, but verify)
echo ".env" >> .gitignore

# 4. Revoke the exposed credentials immediately
#    - Go to the database provider dashboard
#    - Rotate the password
#    - Consider deleting and recreating the database

# 5. Amend the commit to remove .env from history (force-push):
# git filter-branch --force --index-filter \
#   "git rm --cached --ignore-unmatch '.env'" \
#   --prune-empty --tag-name-filter cat -- --all
```

---

## ISSUE 2: No Input Validation for MCP Tools (HIGH)

**File:** `apps/mcp-server/src/index.ts:97-99`
**Severity:** 🟠 HIGH
**Risk:** Injection attacks, malformed input processing
**Details:** MCP `recommend_design` tool casts `args?.prompt` and `args?.developerLevel` directly without validation:
```typescript
const prompt = args?.prompt as string;
const level = args?.developerLevel as any;  // 'any' type!
```
No schema validation library (zod, yup, ajv) is used. Empty prompts, excessively long prompts, or malicious payloads are not rejected.

**Fix:**
```typescript
import { z } from 'zod';

const RecommendSchema = z.object({
  prompt: z.string().min(1).max(1000),
  developerLevel: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
});

// In handler:
const parsed = RecommendSchema.safeParse(args);
if (!parsed.success) {
  return { isError: true, content: [{ type: "text", text: parsed.error.message }] };
}
```

---

## ISSUE 3: No Helmet/Security Headers in Dashboard (HIGH)

**File:** `apps/dashboard/src/app/layout.tsx`
**Severity:** 🟠 HIGH
**Risk:** XSS, clickjacking, MIME-type sniffing
**Details:** Next.js dashboard does not set security headers:
- No `Content-Security-Policy`
- No `X-Content-Type-Options: nosniff`
- No `X-Frame-Options: DENY`
- No `Strict-Transport-Security`

**Fix:**
```typescript
// In next.config.ts or middleware.ts
export const config = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';" },
        ],
      },
    ];
  },
};
```

---

## ISSUE 4: innerHTML Usage in VS Code Extension (MEDIUM)

**File:** `apps/vscode-extension/src/extension.ts:162`
**Severity:** 🟡 MEDIUM
**Risk:** XSS via prompt injection
**Details:** The VS Code extension webview uses `innerHTML` to set content:
```javascript
section.innerHTML = `<div class="category-title">${cat.label}</div>`;
```
While `cat.label` is hardcoded, the pattern is dangerous and could lead to XSS if any dynamic content is rendered this way in the future. The `renderResults` function also takes external data from `message.value`.

**Fix:**
```javascript
// Use textContent + createElement instead
const titleDiv = document.createElement('div');
titleDiv.className = 'category-title';
titleDiv.textContent = cat.label;
section.appendChild(titleDiv);
```

**Note:** The CSP header is correctly set (`default-src 'none'; style-src ${webview.cspSource}; script-src 'nonce-${nonce}'`) which mitigates inline script injection.

---

## ISSUE 5: Console Errors Leak Internal Paths (MEDIUM)

**Files:** `apps/mcp-server/src/index.ts:29`, `packages/recommendation-engine/src/index.ts:15-21`
**Severity:** 🟡 MEDIUM
**Risk:** Information disclosure
**Details:** Error logging exposes internal file paths:
```
[ERROR] Error reading database from path /home/raj/coding and devploement/desgin project/data/knowledge-base.json:
```
In production, this would leak server filesystem structure.

**Fix:**
```typescript
logger.error('Failed to load knowledge base. Check UI_ARCHITECT_DB_PATH env variable.');
// Log detailed path only in development
if (process.env.NODE_ENV === 'development') {
  logger.debug(`Attempted path: ${dbPath}`);
}
```

---

## ISSUE 6: No Rate Limiting on Any Endpoint (MEDIUM)

**Files:** All entry points (CLI, MCP, Dashboard, VS Code)
**Severity:** 🟡 MEDIUM
**Risk:** DoS, resource exhaustion
**Details:** No rate limiting anywhere:
- CLI can be spammed with `uia recommend` calls
- MCP server has no request throttling
- Dashboard server actions have no rate limiting

**Fix:**
- MCP: Use `p-limit` or in-memory token bucket
- Dashboard: Use Next.js rate limiting middleware or Vercel WAF
- CLI: Add cooldown period between calls

---

## ISSUE 7: No Authentication/Authorization (MEDIUM)

**Files:** All entry points
**Severity:** 🟡 MEDIUM
**Risk:** Unauthorized access to sensitive data
**Details:**
- MCP server has no authentication (stdio transport, mitigated by local-only)
- Dashboard has no auth middleware
- CLI is terminal-only (mitigated by local access)
- VS Code extension runs locally

**Note:** Stdio-only MCP is a partial mitigation since it requires local access. However, if deployed as a network service in the future, auth is mandatory.

**Fix:**
- Document that MCP is stdio-only for security
- Add API key authentication for any future network deployment
- Add session/auth to dashboard if deployed publicly

---

## ISSUE 8: No API Key Validation for External Services (LOW)

**Files:** `apps/research-agent/src/index.ts`, `apps/auto-discovery/src/index.ts`
**Severity:** 🟢 LOW
**Risk:** Currently not applicable (simulated data)
**Details:** Research Agent and Auto Discovery use simulated data. When real API integrations are added, they must use environment variables for API keys (never hardcode them).

**Fix:**
- Ensure all future API integrations read keys from `process.env`
- Add validation that required env vars exist at startup
- Never log API keys or tokens

---

## ISSUE 9: Source Maps Exposed in dist/ (LOW)

**Files:** `apps/*/dist/*.js.map`, `packages/*/dist/*.js.map`
**Severity:** 🟢 LOW
**Risk:** Source code exposure if dist/ is deployed
**Details:** Source map files are present in all dist/ directories. If deployed, attackers can reconstruct the original TypeScript source.

**Fix:**
```json
// In tsconfig.json of apps that deploy:
{
  "compilerOptions": {
    "sourceMap": false
  }
}
```
Or use `.map` files in `.gitignore` and strip them during build.

---

## ISSUE 10: No Dependabot/Renovate Configuration (LOW)

**Files:** None
**Severity:** 🟢 LOW
**Risk:** Outdated dependencies with known vulnerabilities
**Details:** No automated dependency update configuration. Dependencies will become stale and accumulate CVEs.

**Fix:**
```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 10
```

---

## Security Score: 45/100

| Category | Score | Notes |
|----------|-------|-------|
| Secrets Management | 20/100 | Live credentials committed |
| Input Validation | 30/100 | No schema validation |
| Output Encoding | 70/100 | CSP helps but innerHTML used |
| Access Control | 50/100 | Stdio mitigates, but no auth |
| Dependency Security | 50/100 | No automated scanning |
| Error Handling | 40/100 | Internal paths leaked |
| Transport Security | 60/100 | Stdio only (good) but no HSTS |
| Security Headers | 20/100 | Missing on dashboard |

## Immediate Action Items

1. **🔥 CRITICAL:** Rotate database credentials immediately
2. **🔥 CRITICAL:** Remove `.env` from git tracking and history
3. **🔴 HIGH:** Add input validation with zod to MCP server
4. **🔴 HIGH:** Add security headers to dashboard
5. **🟡 MEDIUM:** Replace `innerHTML` with safe DOM methods
6. **🟡 MEDIUM:** Sanitize error messages for production
7. **🟡 MEDIUM:** Add rate limiting
8. **🟢 LOW:** Add Dependabot configuration
9. **🟢 LOW:** Remove source maps from production builds
10. **🟢 LOW:** Add `.env.example` with placeholder values
