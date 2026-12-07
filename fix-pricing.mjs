const fs = require('fs');
const p = 'mcp-server/src/tools.mjs';
let s = fs.readFileSync(p, 'utf8');
const oldNote = 'Paid tools go live after the operator sets a receiving wallet address and deploys the remote (Streamable HTTP) build.';
const newNote = 'Live at https://noatmark-mcp.agent-metered.workers.dev/mcp - verification phase on Base Sepolia testnet (test USDC, no real money). Mainnet activation pending a CDP facilitator.';
if (!s.includes('planned_not_live')) { console.log('STATUS_NOT_FOUND'); process.exit(1); }
if (!s.includes(oldNote)) { console.log('NOTE_NOT_FOUND'); process.exit(1); }
s = s.replace('planned_not_live', 'live_testnet').replace(oldNote, newNote);
fs.writeFileSync(p, s);
console.log('PATCH_OK');
