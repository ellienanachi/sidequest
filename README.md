# SideQuest/s

A guild quest board for CIT-U students. Verified Wildcats post what they need help with as **quests** (printing, tutoring, errands, borrowing equipment), and other students ask to do them for a reward held in **escrow**. **Energy** keeps posting fair, and reviews, guild ranks and admin moderation keep it trustworthy.

This repo is the whole app in one place, for the client to test: the team's Spring Boot backend (copied from `sidequest-backend`) and a React frontend in `frontend/` that talks to it.

| Repo | What's in it |
|---|---|
| `sidequest-backend` | Spring Boot API, graded in App Development. The `src/` here is a copy of it |
| `sidequest-frontend` | React + Vite pages, graded in Industry Elective |
| `sidequest` (this one) | Both together, for the client to test the whole app |

## Team and folders

Everyone has their own folder, named after their surname, under `src/main/java/com/sidequest/`.

| Owner | Objectives | Folder | ERD tables |
|---|---|---|---|
| Hynes Gavin Daugdaug | 1: Account, 2: Quest Management | `Daugdaug/` | users, profiles, student_verifications, categories, quests, quest_photos |
| Sean Riley Dela Cruz | 3: Discovery, 4: Transaction & Energy | `DelaCruz/` | saved_quests, category_follows, notifications, quest_acceptances, payments, energy_transactions |
| Chad Ellie Sanchez | 5: Community, Moderation & Guild Rank | `Sanchez/` | guild_ranks, messages, reviews, reports |
| Everyone | config, error handling, sample data | `common/` | |

## Tech stack

| Layer | Choice |
|---|---|
| Backend | Java 25, Spring Boot 3.5 (Web, Data JPA, Validation), Maven wrapper |
| Database | H2 in memory (`dev`, the default), Supabase PostgreSQL (`supabase`), local MySQL (`mysql`) |
| Login | A server session (cookie) from `POST /api/accounts/login`; passwords hashed with BCrypt |
| Frontend | React 19 + Vite + Tailwind CSS in `frontend/` |

## How to run

Needs JDK 25 (`JAVA_HOME` pointing to it) and Node.js 20 or newer. Use two terminals.

```powershell
# Terminal 1, project root: the backend on http://localhost:8080
.\mvnw.cmd spring-boot:run
```

```powershell
# Terminal 2: the React app on http://localhost:5173
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. Vite passes every `/api/...` request on to Spring Boot (see `frontend/vite.config.js`), so the login cookie goes along too. The backend only accepts browser requests from `http://localhost:5173`; set `FRONTEND_ORIGIN` if the app runs somewhere else.

The `dev` profile uses H2: it starts empty, `DevDataSeeder` fills it with sample data, and it resets on every restart. Run the backend tests with `.\mvnw.cmd test`.

### Running on Supabase

1. Copy `.env.example` to `.env` (next to `pom.xml`) and fill in the three `SUPABASE_` values (Supabase: your project > **Connect** > **Session pooler**). `.env` is git-ignored.
2. Start the backend with:

```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=supabase"
```

The tables go in a schema called `sidequest`, not `public`. In the Supabase Table Editor, switch the schema to `sidequest` to see them. The frontend runs the same way on top of it.

## Trying the app

The login page lists the sample accounts while `npm run dev` runs. They all use the password `sidequest123`.

| Account | Email | Try |
|---|---|---|
| Juan (student) | `juan.delacruz@cit.edu` | Post a quest, My Quests (pay, confirm, rate), Messages, Saved, Alerts |
| Mary, Carlo, Bea, Paolo, Jamie | `mary.mendoza@cit.edu`, `carlo.dizon@cit.edu`, ... | The other side of Juan's quests and chats |
| SideQuest Admin | `admin@cit.edu` | Approvals, Reports, Users, Student IDs |
| Nico (`PENDING`) | `nico.santos@cit.edu` | Can't log in until the admin approves his ID on **Student IDs** |

**New account:** **Create an account** with an `@cit.edu` email and a link to an ID photo. The account is `PENDING` and can't log in yet. Log in as the admin, approve it on **Student IDs**, then log in as the new student.

**A quest from start to end:**

1. A student posts a quest. The reward decides the size and the energy it costs: Small ₱30–100 (1 ⚡), Medium ₱101–350 (2 ⚡), Large ₱351+ (3 ⚡).
2. The admin approves it on **Approvals** (or rejects it with a reason, which gives the energy back).
3. Another student opens it on the Quest Board and presses **Request!**
4. The quest giver accepts the request on **My Quests** (the other requests for that quest are declined).
5. The quest giver pays the reward into escrow (GCash, Maya, QR Ph or cash; nothing real is charged). A chat opens on **Messages**.
6. When the work is done, the quest giver presses **Confirm done** and the reward is released.
7. Both rate each other. Either side can cancel before that; a held payment is refunded.

## API

Errors are JSON: `{"error": "..."}`. Endpoints marked 🔒 need the login session.

| Endpoint | What it does |
|---|---|
| `GET /api/health` | `{"status":"ok","app":"SideQuest/s"}` |
| **Accounts (Hynes)** | |
| `POST /api/accounts/register` | `{"email", "password", "fullName", "idPhotoUrl"}`. `@cit.edu` only. The account starts `PENDING` with a student ID check for the admin |
| `POST /api/accounts/login` | `{"email", "password"}` → the account `{id, email, fullName, role, status, tier, energy, preferredLocation}`. Only `ACTIVE` accounts can log in |
| `POST /api/accounts/logout` | Ends the session |
| `GET /api/profiles/{userId}` 🔒, `PUT /api/profiles/{userId}` 🔒 | Your own program and year level: `{"program", "yearLevel"}` |
| `GET /api/profiles/{userId}/quest-history` 🔒 | Your posted and accepted quests |
| `GET /api/verifications` 🔒 | The admin's student ID checks (every status) |
| `POST /api/verifications/{id}/approve` 🔒, `.../reject` 🔒 | Approving makes the account `ACTIVE` |
| **Quests (Hynes)** | |
| `GET /api/categories` | Categories with their open quest count |
| `GET /api/quests` | Every quest, any status. One filter at a time: `?posterId=`, `?categoryId=` or `?search=` |
| `GET /api/quests/{id}` | One quest |
| `POST /api/quests` 🔒 | `{"categoryId", "title", "description", "reward", "location", "deadline"}`. Saved as `PENDING`; costs 1 to 3 energy by size |
| `PUT /api/quests/{id}` 🔒 | Edit your `PENDING` or `OPEN` quest (same body) |
| `POST /api/quests/{id}/cancel` 🔒, `DELETE /api/quests/{id}` 🔒 | Cancel your quest, or delete it if nobody asked for it yet |
| `POST /api/quests/{id}/repost` 🔒 | Post a `COMPLETED` or `EXPIRED` quest again, due in 7 days; costs energy like posting |
| **Discovery (Riley)** | |
| `GET /api/saved-quests/user/{userId}`, `POST /api/saved-quests`, `DELETE /api/saved-quests/{id}` | Saved quests: `{"userId", "questId"}` |
| `GET /api/category-follows/user/{userId}`, `POST /api/category-follows`, `DELETE /api/category-follows/{id}` | Followed categories: `{"userId", "categoryId"}` |
| `GET /api/notifications/user/{userId}`, `.../unread-count`, `PATCH /api/notifications/{id}/read`, `POST /api/notifications` | Alerts, newest first |
| **Transaction (Riley)** | |
| `GET /api/quest-acceptances/adventurer/{userId}`, `GET /api/quest-acceptances/quest/{questId}` | Requests to do a quest |
| `POST /api/quest-acceptances` | `{"questId", "adventurerId", "status": "requested"}` |
| `PATCH /api/quest-acceptances/{id}/status` | `{"status"}`: `requested` → `accepted` or `rejected`; `accepted` → `in_progress`; `in_progress` → `completed`; any open one → `cancelled` |
| `GET /api/payments/payer/{userId}`, `POST /api/payments` | `{"payerId", "acceptanceId", "amount", "method"}`; method `gcash`, `maya`, `qrph` or `cod` |
| `PATCH /api/payments/{id}/status` | `pending` → `held` → `released` or `refunded` |
| `GET /api/energy-transactions/user/{userId}`, `.../balance` | Energy history |
| **Community and moderation (Chad)** | |
| `GET /api/profiles/{userId}/public` | Name, program, status, guild rank, average rating and reviews |
| `GET /api/guild-ranks/{userId}` | Rank and progress to the next one |
| `GET /api/messages/conversations?userId=` | One chat per accepted job |
| `GET /api/messages?questId=&userId=`, `POST /api/messages`, `POST /api/messages/read` | Read, send (`{"questId", "senderId", "body"}`) and mark read |
| `POST /api/reviews` | `{"acceptanceId", "reviewerId", "rating", "comment"}`, after a completed job |
| `POST /api/reports`, `GET /api/reports?status=&targetType=` | Report a `QUEST`, `USER` or `ACCEPTANCE` (a dispute) |
| `POST /api/reports/{id}/review`, `.../resolve`, `.../dismiss` | `{"adminId"}` |
| `GET /api/admin/quests?status=PENDING`, `POST /api/admin/quests/{id}/approve`, `.../reject` | Quest approvals; rejecting refunds the energy |
| `GET /api/admin/users?status=`, `POST /api/admin/users/{id}/suspend`, `.../ban`, `.../reinstate` | `{"adminId", "reason"}` |

The `postman/` folder has a Postman collection for Chad's endpoints.

## Known gaps

Things the frontend works around for now, to fix in the backend:

- New accounts start with 0 energy, so a new student can't post until energy is added.
- A quest stays `OPEN` after someone is accepted or finishes it, so it stays on the Quest Board (the quest page says "Taken"), and it never becomes `COMPLETED`, so only the sample quests can be reposted.
- Accepting a request only alerts the adventurer, so the frontend posts the alert for the quest giver itself. Approving a quest doesn't alert the category's followers, so the Saved page lists open quests in followed categories instead.
- Finishing a job doesn't give the adventurer rank points (only reviews do).
- Riley's endpoints answer `500 {"error": "Something went wrong"}` for their own errors (like saving a quest twice) instead of 400, 404 or 409.
- There's no endpoint to read your own account, so the energy in the top bar is the login value, updated when you post. A refund shows after logging in again.
- A rejected student ID can't be sent again from the app, because a `PENDING` account can't log in.

## Rules for the code

- Controllers return DTOs, never entities. `passwordHash` never leaves the server.
- Throw `NotFoundException` (404), `BadRequestException` (400) or `ConflictException` (409) from `common/web`.
- Table and column names follow the ERD.
- Never commit secrets. `.env` is git-ignored; only `.env.example` is committed.
- Commit messages follow Conventional Commits: `feat(community): let adventurers leave a review`.
