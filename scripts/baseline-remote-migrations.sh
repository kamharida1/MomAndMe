#!/usr/bin/env bash
set -euo pipefail

# Marks migrations 000–013 as already applied on a remote project that was
# created with the legacy schema (profiles, children, etc. already exist).
# After this, `supabase db push` only applies new migrations (e.g. 014).

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

VERSIONS=(
  000
  001
  002
  003
  004
  005
  006
  007
  008
  009
  010
  011
  012
  013
)

echo "Marking legacy migrations as applied on linked remote project..."
echo "(Use this when profiles/children/etc. already exist from the first deploy.)"
for version in "${VERSIONS[@]}"; do
  echo "  → repair $version"
  npx supabase migration repair "$version" --status applied
done

echo ""
echo "Done. Run: npx supabase db push"
echo "That should apply only migration 014 (super admin) and any newer files."
