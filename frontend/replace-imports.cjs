const fs = require('fs');
const path = require('path');
const root = process.cwd();
const replacements = [
  ['@/components/ui/button', '@/components/ui'],
  ['@/components/ui/input', '@/components/ui'],
  ['@/components/ui/card', '@/components/ui'],
  ['@/components/ui/badge', '@/components/ui'],
  ['@/components/ui/PageHeader', '@/components/ui'],
  ['@/components/ui/select', '@/components/ui'],
  ['@/components/ui/textarea', '@/components/ui'],
  ['@/components/ui/box', '@/components/ui'],
  ['@/components/ui/checkbox', '@/components/ui'],
  ['@/components/ui/radio', '@/components/ui'],
  ['@/components/ui/pagination', '@/components/ui'],
  ['@/components/ui/tabs', '@/components/ui'],
  ['@/components/ui/modal', '@/components/ui'],
  ['@/components/ui/loader', '@/components/ui'],
  ['@/components/shared/StatusBadge', '@/components/shared'],
  ['@/components/shared/DataTable', '@/components/shared'],
  ['@/components/shared/AgentationLoader', '@/components/shared'],
  ['@/components/shared/RoleRoute', '@/components/shared'],
  ['@/components/shared/ProtectedRoute', '@/components/shared'],
  ['@/components/shared/StatCard', '@/components/shared'],
  ['@/components/auth/PortalLoginForm', '@/components/auth'],
  ['@/components/admin/AdminPrimitives', '@/components/admin'],
  ['@/components/layout/Header', '@/components/layout'],
  ['@/components/layout/Sidebar', '@/components/layout'],
  ['@/components/layout/AppLayout', '@/components/layout'],
];

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (full.endsWith('.ts') || full.endsWith('.tsx')) {
      let content = fs.readFileSync(full, 'utf8');
      let updated = content;
      for (const [from, to] of replacements) {
        updated = updated.split(`from '${from}'`).join(`from '${to}'`);
        updated = updated.split(`from "${from}"`).join(`from "${to}"`);
      }
      if (updated !== content) {
        fs.writeFileSync(full, updated, 'utf8');
        console.log('updated', full);
      }
    }
  }
}

walk(root);
console.log('done');
