---
name: principle-enforce-where-it-is-stored
description: "Apply when more than one client (a web app, an API caller, an agent or MCP tool, an import job) can write the same data, or when a client fills in or corrects a field before sending it. The system that stores the data enforces its rules for every writer; a client that covers for a missing server rule hides the gap."
user-invocable: false
---

# Enforce Where It Is Stored

The rule for what a record may hold lives where the record is stored: the API that writes it, and the database constraint beneath it. Every writer passes through that rule. The web app, an agent's tool, a script, and an import job are all just clients.

**Why:** when each client carries its own copy of the rule, the copies drift, and the next client to arrive (an agent, an integration, another environment) writes rows the others never would. A client that pads a field ("send `0` so the server doesn't break") makes the missing server rule invisible until a client that does not pad it shows up.

**The pattern:**
- **Validate every write body on the server**, against the same schema whichever client sent it. Reject what breaks a rule; do not store it and hope a reader copes.
- **Back the invariants that matter with database constraints**, so a path that skips the API still cannot store a broken row.
- **Treat client-side checks as feedback, not enforcement.** Instant feedback in the browser can share the server's code, but the server decides.
- **When a client works around a server gap, fix the server**, then delete the workaround.
- **The server makes identity and entitlement.** A row's id, its owner (user id, `sub`, organization), a billing or payment-provider id, a storage key, and what the customer paid for come from the server or from the provider's own record, never from a request body. Refuse a body that names one. A client that may choose an id may choose another row's id.
- **A refused write changes nothing.** Run every check before the first write, and put the writes of one request in one transaction. A write that commits part of its work and then refuses the rest leaves a state no client asked for.

**The tests:**
- "If a new client sent the minimal body the API accepts, would the stored row still be valid?"
- "Is this client changing data to suit the server? If so, the rule belongs on the server."
- Send each create once with every required field left out in turn, then once each with an empty body, a body that is not JSON, a JSON body that is not an object (`null`, a number, a string), and each field in turn sent as the wrong type (a name that is a number or an object, an id list that is a string). Each answer is a 400 that names the problem, never a 500 and never a stored default.
- Send each number or date that arrives as text (a query parameter, a header, a spreadsheet cell) blank (`""`), as spaces (`" "`), with an empty list item (`1,,3`), too large for its column (`1e20`), and garbled (`asOf=garbled`). `Number("")` and `Number(" ")` are 0 and `split(",").map(Number)` turns a gap into 0, so a blank becomes a real value. Each answer is a 400 or a clear "empty", never a guessed 0, a 500 from the database, or a paid lookup the caller never asked for.
- Make the last check of a multi-part write fail, and assert that nothing it would have written is stored.
- Send a batch that names one live row and one row another client deleted, and one that moves a row onto a deleted parent. Each answer is a 404 and nothing in the batch is stored, never a 200 that saves the live row and drops the other.

Builds on [Boundary Discipline](../principle-boundary-discipline/SKILL.md): this names which boundary owns a rule when several clients share one store.
