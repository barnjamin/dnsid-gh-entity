import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { loadEd25519NoteSigner } from '../tools/src/keys.mjs';
import { leafHash, merkleRoot } from '../tools/src/merkle.mjs';
import { parsePolicyDocument, verifyCheckpointWithPolicy } from '../tools/src/note.mjs';
import { cosignCheckpointInDir, readLogMetadata, verifyLogDir } from '../tools/src/store.mjs';

const dir = 'agent/docs/tlog';
const origin = 'agent.dnsid-gh.com/tlog';
const policyText = readFileSync('witness/dnsid-policy', 'utf8');
const policy = parsePolicyDocument(policyText, origin);
const previous = verifyCheckpointWithPolicy(
  readFileSync('witness/checkpoint', 'utf8'), origin, policy,
).checkpoint;

const meta = readLogMetadata(dir);
assert.equal(meta.origin, origin);
assert.equal(meta.scope, 'public');
assert.equal(meta.policyText, policyText);
const current = await verifyLogDir(dir);
assert.equal(current.nonLifecycleIndexes.length, 0);
assert(current.treeSize >= previous.size, 'log rollback');
// Full tiles are available, so check the previous root directly against the prefix.
const prefix = current.entries.slice(0, previous.size).map(leafHash);
assert(merkleRoot(prefix).equals(previous.hash), 'conflicting log history');

const witnessSigner = loadEd25519NoteSigner(process.env.TLOG_WITNESS_KEY, 'witness.' + origin);
const { checkpointText } = await cosignCheckpointInDir({ dir, witnessSigner });
writeFileSync('witness/checkpoint', checkpointText);
