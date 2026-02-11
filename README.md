1️⃣ What problem JWT solves
Before JWT, apps usually:

Stored session state on the server (session tables, Redis, etc.)
Needed a lookup on every request

JWT (JSON Web Token) solves this by:

Making authentication stateless
Letting the server verify identity without DB lookup
Encoding user identity inside a signed token

In short:
JWT proves “who the user is” on every request, without server-side session storage.

2️⃣ High‑level explanation
“In my Next.js app, I use JWT-based authentication with HTTP‑only cookies.
When a user logs in, the server validates credentials, signs a JWT containing the user’s ID, and stores it in an HTTP‑only cookie.
On subsequent requests, the cookie is automatically sent by the browser, the server verifies the JWT, extracts the user ID, and uses it to fetch and mutate user‑specific data from the database.”

3️⃣ Step‑by‑step JWT flow in your project
Let’s walk through the exact lifecycle you built.

✅ Step 1: User submits credentials (Login / Register)

User enters email + password
Form submits to a Server Action (loginAction / registerAction)
This runs only on the server

Key points to say:

Passwords are never handled on the client
Server Actions eliminate the need for REST login APIs

✅ Step 2: Server verifies credentials
On the server:

Fetch user by email using Prisma
Compare password using bcrypt.compare
If invalid → return a structured error (not a crash)

Important interview line:
“Passwords are stored hashed, and comparison is done using bcrypt, never plaintext.”

✅ Step 3: Server creates a JWT
If credentials are valid:
The server creates a JWT containing:

sub → user ID (primary identifier)
email → optional, for convenience
iat / exp → issued at & expiry

Example payload (conceptual):
JSON{ "sub": "ckx123abc", "email": "user@example.com", "exp": 1710000000}Show more lines
Key concepts to explain:

The token is signed, not encrypted
Signature prevents tampering
Anyone can read it, only the server can verify it

✅ Step 4: JWT is stored in an HTTP‑only cookie
Instead of localStorage, you used:

HTTP‑only cookie
Set only on the server

Why this matters (interview gold):
✅ Protects against XSS
✅ Automatically sent with every request
✅ Not accessible via document.cookie

“Using HTTP‑only cookies is safer than localStorage because JavaScript can’t read or modify the token.”

✅ Step 5: Browser automatically sends JWT on every request
From now on:

Every page request
Every Server Action
Every Route Handler

→ Browser includes the cookie automatically
No manual headers needed.

✅ Step 6: Server extracts & verifies JWT
Whenever your app needs the current user:

Read cookie
Verify JWT signature using secret
Decode payload
Extract userId = payload.sub

This logic lives in:

getSessionUser()

Important:

No DB call needed to authenticate
DB is only used to fetch app data

✅ Step 7: User ID is used for authorization
Now comes the most important distinction:

JWT handles authentication
Database queries handle authorization

Examples:

Create item → attach userId
Read items → where userId = session.sub
Update/delete → enforce id + userId

This is why:

User A never sees User B’s data
Even if someone guesses an item ID, DB blocks it

4️⃣ How JWT + Next.js Server Actions fit perfectly
This is a strong architectural point.
Why this works well in Next.js App Router:

FeatureRoleServer ActionsHandle login, mutations securelyServer ComponentsFetch user‑scoped dataCookiesTransport JWT automaticallyJWTStateless authenticationPrismaEnforces ownership at DB level

“Because Server Actions run on the server, the JWT cookie is always available and secure.”

5️⃣ How user‑specific items are enforced (important clarification)
You asked this earlier, so here’s the clean mental model:
JWT alone ❌ does NOT give user‑specific data
JWT only answers:

“Who is this user?”

User‑specific data comes from:

Schema
Plain Textprisma isn’t fully supported. Syntax highlighting is based on Plain Text.Item.userId → User.idShow more lines

Queries
TypeScriptwhere: { userId: session.sub }Show more lines

Mutation guards
TypeScriptdeleteMany({ where: { id, userId } })Show more lines

So in interviews, say:

“JWT authenticates the user, but data isolation is enforced at the database query level using userId filters.”

That sentence is 🔥.

6️⃣ Common interviewer follow‑ups (with answers)
❓ Why JWT instead of server sessions?
Answer:

Stateless
Horizontally scalable
No session store needed
Easy to use with Serverless / Edge

❓ Why HTTP‑only cookies instead of Authorization header?
Answer:

Safer against XSS
Automatically sent by browser
Simpler integration with Server Components

❓ How do you handle logout?
Answer:

Delete the cookie on the server
Token becomes inaccessible
No server cleanup needed

❓ What about CSRF?
Answer:

SameSite=Lax cookie mitigates most CSRF
For sensitive actions, CSRF tokens can be added
Or switch to SameSite=Strict

❓ Can JWT be revoked?
Answer:

Not inherently (stateless)
Options:

Short expiry
Token versioning in DB
Blacklist for critical systems

7️⃣ One‑paragraph “perfect” answer:
“In my Next.js App Router project, I implemented JWT-based authentication using HTTP‑only cookies.
On login, the server validates credentials, signs a JWT containing the user’s ID, and stores it in a secure cookie.
On every request, the server verifies the JWT, extracts the user ID, and uses it to scope database queries via Prisma.
Authentication is stateless, secure against XSS, and authorization is enforced at the database level using user ownership.”

---

Next Topics:
Add refresh tokens
Add RBAC (roles)
Compare JWT vs NextAuth
Or refactor this into production‑grade auth
