/**
 * Migration Blueprints for Firestore & Supabase.
 *
 * The UI interacts strictly through `DeliberationRepository`
 * (`src/lib/storage/repository.ts`). Swapping local-first persistence for a
 * hosted database requires implementing those 4 methods with append-only rules.
 */

export const FIRESTORE_ADAPTER_BLUEPRINT = `// Firestore layout (append-only enforcement via Security Rules)
// /citizens/{uid}/drafts/current         -> { drafts: Record<string, QuestionResponse> }
// /citizens/{uid}/tree_rings/{ringId}    -> immutable TreeRingSnapshot
// Security rule:
//   match /citizens/{uid}/tree_rings/{ringId} {
//     allow read: if request.auth != null;
//     allow create: if request.auth.uid == uid;
//     allow update, delete: if false; // Immutable Tree-Ring History
//   }`;

export const SUPABASE_ADAPTER_BLUEPRINT = `-- Supabase / Postgres schema (append-only RLS)
CREATE TABLE tree_ring_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  citizen_id uuid NOT NULL REFERENCES auth.users(id),
  version text NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  red_blue_charge numeric(5,1) NOT NULL CHECK (red_blue_charge BETWEEN -100 AND 100),
  purple_balance numeric(5,1) NOT NULL CHECK (purple_balance BETWEEN 0 AND 100),
  consensus_core_ids text[] NOT NULL,
  frontier_ids text[] NOT NULL,
  responses jsonb NOT NULL
);

ALTER TABLE tree_ring_snapshots ENABLE ROW LEVEL SECURITY;
-- Allow INSERT and SELECT only; omit UPDATE and DELETE policies for immutability.
CREATE POLICY "Insert own ring" ON tree_ring_snapshots
  FOR INSERT WITH CHECK (auth.uid() = citizen_id);
CREATE POLICY "Read public rings" ON tree_ring_snapshots
  FOR SELECT USING (true);`;
