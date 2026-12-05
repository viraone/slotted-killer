import assert from "node:assert/strict";
import { handler, handleOf, peopleOf } from "../ig-handles/index.ts";

Deno.env.set("SUPABASE_URL", "https://example.supabase.co");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "service-key");

const URL = "https://example.test/functions/v1/ig-handles";
const KEY = "a".repeat(40);

type Call = { url: string; method: string; headers: Headers; body: unknown };

function stubFetch(routes: Record<string, { status: number; body: unknown }>) {
  const calls: Call[] = [];
  const original = globalThis.fetch;
  globalThis.fetch = ((input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const url = String(input instanceof Request ? input.url : input);
    let parsedBody: unknown = init?.body;
    if (typeof init?.body === "string") {
      try {
        parsedBody = JSON.parse(init.body);
      } catch {
        parsedBody = init.body;
      }
    }
    calls.push({ url, method: (init?.method ?? "GET").toUpperCase(), headers: new Headers(init?.headers), body: parsedBody });
    
    let status = 200;
    let body: unknown = [];
    
    if (url.includes("/rest/v1/signups")) {
      const route = routes["signups"];
      if (route) { status = route.status; body = route.body; }
    } else if (url.includes("/auth/v1/admin/users")) {
      const route = routes["accounts"];
      if (route) { status = route.status; body = route.body; }
    } else {
      // Sheet or other, default to failure if not explicitly routed or if no route matches
      const route = routes["sheet"];
      if (route) { status = route.status; body = route.body; }
      else { status = 500; body = []; }
    }
    
    return Promise.resolve(new Response(JSON.stringify(body), { status }));
  }) as typeof fetch;
  return { calls, restore: () => (globalThis.fetch = original) };
}

function get(key?: string): Request {
  const headers: Record<string, string> = {};
  if (key) headers["x-handles-key"] = key;
  return new Request(URL, { headers });
}

Deno.test("handleOf normalizes valid handles", () => {
  assert.equal(handleOf("@Bob.Smith"), "bob.smith");
  assert.equal(handleOf("https://www.instagram.com/jane_doe/?hl=en"), "jane_doe");
});

Deno.test("handleOf rejects invalid or placeholder handles", () => {
  assert.equal(handleOf("n/a"), "");
  assert.equal(handleOf("none"), "");
  assert.equal(handleOf(""), "");
  assert.equal(handleOf("two words"), "");
  assert.equal(handleOf("a@b.com"), "");
  assert.equal(handleOf("..."), "");
});

Deno.test("peopleOf deduplicates by handle and keeps only name and handle", () => {
  const rows = [
    { name: "Alice", instagram: "@alice", email: "secret@example.com" },
    { name: "Alice Duplicate", instagram: "alice", email: "other@example.com" },
    { name: "Bob", instagram: "@bob", email: "bob@example.com" },
  ];
  const people = peopleOf(rows);
  assert.deepEqual(people, [
    { name: "Alice", handle: "alice" },
    { name: "Bob", handle: "bob" },
  ]);
});

Deno.test("handler refuses POST", async () => {
  const stub = stubFetch({});
  try {
    const response = await handler(new Request(URL, { method: "POST" }));
    assert.equal(response.status, 405);
    assert.equal(stub.calls.length, 0);
  } finally {
    stub.restore();
  }
});

Deno.test("handler returns 503 if IG_HANDLES_KEY is unset", async () => {
  Deno.env.delete("IG_HANDLES_KEY");
  const stub = stubFetch({});
  try {
    const response = await handler(get());
    assert.equal(response.status, 503);
    assert.equal(stub.calls.length, 0);
  } finally {
    stub.restore();
  }
});

Deno.test("handler returns 503 if IG_HANDLES_KEY is too short", async () => {
  Deno.env.set("IG_HANDLES_KEY", "short");
  const stub = stubFetch({});
  try {
    const response = await handler(get());
    assert.equal(response.status, 503);
    assert.equal(stub.calls.length, 0);
  } finally {
    stub.restore();
  }
});

Deno.test("handler returns 401 if key is missing or wrong", async () => {
  Deno.env.set("IG_HANDLES_KEY", KEY);
  const stub = stubFetch({});
  try {
    const noHeader = await handler(get());
    assert.equal(noHeader.status, 401);
    
    const wrongHeader = await handler(get("wrong-key"));
    assert.equal(wrongHeader.status, 401);
    
    assert.equal(stub.calls.length, 0);
  } finally {
    stub.restore();
  }
});

Deno.test("handler returns 200 with partial data when sign-ups succeed and sheet fails", async () => {
  Deno.env.set("IG_HANDLES_KEY", KEY);
  const stub = stubFetch({
    signups: { status: 200, body: [{ name: "A", instagram: "@a_one" }] },
    accounts: { status: 200, body: { users: [] } },
    sheet: { status: 500, body: [] }
  });
  try {
    const response = await handler(get(KEY));
    assert.equal(response.status, 200);
    
    const text = await response.text();
    const body = JSON.parse(text);
    assert.equal(body.partial, true);
    assert.deepEqual(body.people, [{ name: "A", handle: "a_one" }]);
    assert.equal(text.includes("secret@example.com"), false);
    
    assert.equal(response.headers.get("access-control-allow-origin"), null);
    assert.equal(response.headers.get("cache-control"), "no-store");
    
    assert.equal(stub.calls.length, 2);
    const signupsCall = stub.calls.find(c => c.url.includes("/rest/v1/signups"));
    assert.ok(signupsCall);
    assert.match(signupsCall.url, /select=name,instagram/);
    assert.match(signupsCall.url, /is_verified=eq.true/);
  } finally {
    stub.restore();
  }
});

Deno.test("handler returns 502 if both sign-ups and sheet fail", async () => {
  Deno.env.set("IG_HANDLES_KEY", KEY);
  const stub = stubFetch({
    signups: { status: 500, body: [] },
    accounts: { status: 500, body: [] },
    sheet: { status: 500, body: [] }
  });
  try {
    const response = await handler(get(KEY));
    assert.equal(response.status, 502);
    assert.equal(stub.calls.length, 2);
  } finally {
    stub.restore();
  }
});

Deno.test("handler merges sign-ups and accounts correctly", async () => {
  Deno.env.set("IG_HANDLES_KEY", KEY);
  const stub = stubFetch({
    signups: { status: 200, body: [{ name: "A", instagram: "@a_one" }] },
    accounts: {
      status: 200,
      body: {
        users: [
          {
            email_confirmed_at: "2023-01-01T00:00:00Z",
            created_at: "2023-01-01T00:00:00Z",
            last_sign_in_at: "2023-01-02T00:00:00Z",
            email: "secret@example.com",
            user_metadata: { stage_name: "Old", instagram: "old_one" }
          },
          {
            email_confirmed_at: "2023-01-01T00:00:00Z",
            created_at: "2023-01-01T00:00:00Z",
            last_sign_in_at: "2023-01-03T00:00:00Z",
            email: "secret@example.com",
            user_metadata: { stage_name: "New", instagram: "https://instagram.com/new_one" }
          },
          {
            email_confirmed_at: null,
            created_at: "2023-01-01T00:00:00Z",
            last_sign_in_at: "2023-01-04T00:00:00Z",
            email: "secret@example.com",
            user_metadata: { stage_name: "Ghost", instagram: "ghost" }
          },
          {
            email_confirmed_at: "2023-01-01T00:00:00Z",
            created_at: "2023-01-01T00:00:00Z",
            last_sign_in_at: "2023-01-05T00:00:00Z",
            email: "secret@example.com",
            user_metadata: { stage_name: "Empty", instagram: "" }
          }
        ]
      }
    },
    sheet: { status: 500, body: [] }
  });
  try {
    const response = await handler(get(KEY));
    assert.equal(response.status, 200);
    
    const text = await response.text();
    const body = JSON.parse(text);
    assert.equal(body.partial, true);
    assert.deepEqual(body.people, [
      { name: "A", handle: "a_one" },
      { name: "New", handle: "new_one" },
      { name: "Old", handle: "old_one" }
    ]);
    assert.equal(text.includes("secret@example.com"), false);
    assert.equal(response.headers.get("access-control-allow-origin"), null);
    assert.equal(response.headers.get("cache-control"), "no-store");
  } finally {
    stub.restore();
  }
});

Deno.test("handler handles accounts pagination", async () => {
  Deno.env.set("IG_HANDLES_KEY", KEY);
  const usersPage1 = Array.from({ length: 200 }, (_, i) => ({
    email_confirmed_at: "2023-01-01T00:00:00Z",
    created_at: "2023-01-01T00:00:00Z",
    last_sign_in_at: "2023-01-01T00:00:00Z",
    email: `user${i}@example.com`,
    user_metadata: { stage_name: `User${i}`, instagram: `user${i}` }
  }));
  const usersPage2 = [{
    email_confirmed_at: "2023-01-01T00:00:00Z",
    created_at: "2023-01-01T00:00:00Z",
    last_sign_in_at: "2023-01-01T00:00:00Z",
    email: "user200@example.com",
    user_metadata: { stage_name: "User200", instagram: "user200" }
  }];

  const stub = stubFetch({
    signups: { status: 200, body: [] },
    accounts: { status: 200, body: { users: usersPage1 } },
    sheet: { status: 500, body: [] }
  });
  
  // Override fetch to handle pagination specifically
  const original = globalThis.fetch;
  let accountCallCount = 0;
  globalThis.fetch = ((input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const url = String(input instanceof Request ? input.url : input);
    if (url.includes("/auth/v1/admin/users")) {
      accountCallCount++;
      if (accountCallCount === 1) {
        return Promise.resolve(new Response(JSON.stringify({ users: usersPage1 }), { status: 200 }));
      } else if (accountCallCount === 2) {
        return Promise.resolve(new Response(JSON.stringify({ users: usersPage2 }), { status: 200 }));
      }
    }
    return stub.calls.length ? Promise.resolve(new Response(JSON.stringify([]), { status: 200 })) : Promise.resolve(new Response(JSON.stringify([]), { status: 500 }));
  }) as typeof fetch;

  try {
    const response = await handler(get(KEY));
    assert.equal(response.status, 200);
    assert.equal(accountCallCount, 2);
    const text = await response.text();
    const body = JSON.parse(text);
    assert.equal(body.partial, true);
    assert.equal(body.people.length, 201);
  } finally {
    globalThis.fetch = original;
    stub.restore();
  }
});

Deno.test("handler returns 200 and partial true when sign-ups fail but accounts work", async () => {
  Deno.env.set("IG_HANDLES_KEY", KEY);
  const stub = stubFetch({
    signups: { status: 500, body: [] },
    accounts: {
      status: 200,
      body: {
        users: [
          {
            email_confirmed_at: "2023-01-01T00:00:00Z",
            created_at: "2023-01-01T00:00:00Z",
            last_sign_in_at: "2023-01-01T00:00:00Z",
            email: "secret@example.com",
            user_metadata: { stage_name: "Acc", instagram: "acc_one" }
          }
        ]
      }
    },
    sheet: { status: 500, body: [] }
  });
  try {
    const response = await handler(get(KEY));
    assert.equal(response.status, 200);
    const text = await response.text();
    const body = JSON.parse(text);
    assert.equal(body.partial, true);
    assert.deepEqual(body.people, [{ name: "Acc", handle: "acc_one" }]);
  } finally {
    stub.restore();
  }
});
