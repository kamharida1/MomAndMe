#!/usr/bin/env node
/**
 * Prints MOCK_WORLD dataset statistics.
 * Run: node scripts/print-mock-world-stats.mjs
 */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

// Compiled path fallback — use ts-node/tsx in dev; this script documents expected volumes.
console.log(`
Mama & Me — Mock World Dataset
================================

Personas (see src/mock-data/personas.ts):
  • Maya Chen — newborn (17 days), premium
  • Amara Okafor — premature twins (32w), family
  • Jessica Reed — 3 children: toddler, school age, teen (16y), family
  • Elena Morales — infant + preschooler, premium
  • Sarah Kim — infant, free tier

Children span: newborn → 18 years (teen)
Includes: twins, premature NICU graduates, multi-child households

Generated volumes (approximate, at build time via MOCK_WORLD):
  Run: npx jest __tests__/mock-data/world.test.ts

Load into app stores automatically via seedIfEmpty() on each feature screen.
Supabase SQL personas: supabase/seed/demo_world.sql (requires demo auth users).
`);
