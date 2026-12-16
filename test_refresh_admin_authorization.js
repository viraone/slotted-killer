const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('app.js', 'utf8');
const start = source.indexOf('async function refreshAdminAuthorization(');
assert.ok(start >= 0, 'refreshAdminAuthorization exists in app.js');
const end = source.indexOf('\nasync function ', start + 1);
const fnSource = source.slice(start, end === -1 ? undefined : end);

// Runs refreshAdminAuthorization against stubbed DOM/auth globals. `rpcThrows`
// simulates a transient network hiccup; `rpcResult` is what rpc() resolves to.
async function run({ rpcResult, rpcThrows, initiallyAuthorized }) {
  const context = {};
  vm.createContext(context);
  const state = { signOutCalls: 0, messages: [] };
  context.console = { error: () => {}, log: () => {}, warn: () => {} };
  context.adminIsAuthorized = Boolean(initiallyAuthorized);
  context.setAdminNavGhost = () => {};
  context.adminPanel = { hidden: !initiallyAuthorized };
  context.adminSignInCard = { hidden: Boolean(initiallyAuthorized) };
  context.adminWhoami = { textContent: '' };
  context.showAdminSignInMessage = (message) => { state.messages.push(message); };
  context.supabaseClient = {
    rpc: async () => {
      if (rpcThrows) throw new Error('network hiccup');
      return rpcResult;
    },
    auth: { signOut: async () => { state.signOutCalls += 1; } }
  };
  vm.runInContext(fnSource, context);
  const result = await context.refreshAdminAuthorization({ user: { email: 'vxayananh@gmail.com' } });
  return {
    result,
    signOutCalls: state.signOutCalls,
    messages: state.messages,
    authorized: context.adminIsAuthorized,
    panelHidden: context.adminPanel.hidden,
    whoami: context.adminWhoami.textContent
  };
}

(async () => {
  // The fix: a transient check failure while the panel is closed must NOT sign
  // the user out (it used to) — it keeps them signed in and asks for a retry.
  const coldHiccup = await run({ rpcThrows: true, initiallyAuthorized: false });
  assert.equal(coldHiccup.signOutCalls, 0, 'a transient check failure must not sign out');
  assert.equal(coldHiccup.result, false);
  assert.equal(coldHiccup.messages.length, 1, 'a retry message is shown');
  assert.match(coldHiccup.messages[0], /still signed in/i);

  // A transient failure during an hourly refresh with the panel already open
  // leaves the session and panel untouched, with no alarming message.
  const warmHiccup = await run({ rpcThrows: true, initiallyAuthorized: true });
  assert.equal(warmHiccup.signOutCalls, 0, 'a transient check failure must not sign out');
  assert.equal(warmHiccup.result, true, 'an already-authorized session stays authorized');
  assert.equal(warmHiccup.authorized, true);
  assert.equal(warmHiccup.panelHidden, false, 'the open panel is left visible');
  assert.equal(warmHiccup.messages.length, 0, 'no message while the panel is open');

  // An RPC error object (not a throw) is also a transient failure, not a sign out.
  const errorObject = await run({ rpcResult: { data: null, error: { message: 'boom' } }, initiallyAuthorized: false });
  assert.equal(errorObject.signOutCalls, 0, 'an RPC error object must not sign out');

  // A definitive "not an admin" answer still signs out (defensive path kept).
  const notAdmin = await run({ rpcResult: { data: false, error: null }, initiallyAuthorized: false });
  assert.equal(notAdmin.signOutCalls, 1, 'a definitive non-admin answer signs out');
  assert.equal(notAdmin.result, false);

  // Happy path: admin confirmed, panel revealed, whoami set.
  const admin = await run({ rpcResult: { data: true, error: null }, initiallyAuthorized: false });
  assert.equal(admin.signOutCalls, 0, 'a confirmed admin stays signed in');
  assert.equal(admin.result, true);
  assert.equal(admin.authorized, true);
  assert.equal(admin.panelHidden, false);
  assert.equal(admin.whoami, 'Signed in as vxayananh@gmail.com');

  console.log('PASS: admin authorization survives transient check failures and only signs out on a definitive non-admin answer');
})();