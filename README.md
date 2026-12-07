# SideQuest/s

A guild quest board for CIT-U students. Verified Wildcats post what they need help with as **quests** (printing, tutoring, errands, borrowing equipment), and other students accept and complete them for a reward held in **escrow**. An **energy** system keeps the board fair, and ratings, reviews, guild ranks and admin moderation keep it trustworthy.

It is a web app that also works on phones (the layout switches to a bottom bar on small screens).

> **Status:** in progress. The database (all 16 tables from the ERD), the workbook rules, a simulated payment gateway, read-only endpoints and a React Quest Board are in place. Objective 1 has student ID verification (submit, approve, reject). Objective 5 has guild ranks, profiles, reviews, reports and disputes, quest approvals, messaging, and suspending or banning users. Posting and accepting quests, paying and login are still TODO.
>
> **Source of truth:** the requirements workbook (`SML_Software_Requirements_Deliverables.xlsx`). The Figma file is the visual reference.

## Team and objectives

| Objective | Modules | Owner | Package |
|---|---|---|---|
| 1. Account | Account Management | Hynes Gavin Daugdaug | `account` |
| 2. Quests | Quest Management, Quest Reposting | Hynes Gavin Daugdaug | `quest` |
| 3. Discovery | Discovery & Browsing (Quest Board), Quest Alerts | Sean Riley Dela Cruz | `discovery` |
| 4. Transaction | Quest & Reward Transaction, Energy System and Subscription | Sean Riley Dela Cruz | `transaction` |
| 5. Community | Community Engagement, Guild Rank | Chad Ellie Sanchez | `community` |
| 5. Moderation | Admin & Moderation | Chad Ellie Sanchez | `admin` |
| Shared | Health check, errors, dev sample data | everyone | `common` |

## Tech stack

| Layer | Choice |
|---|---|
| Language | Java 25 (LTS) |
| Framework | Spring Boot 3.5.x (Web, Data JPA, Validation, DevTools) |
| Build | Maven (wrapper included: `mvnw` / `mvnw.cmd`) |
| Database | H2 in-memory (dev), PostgreSQL on Render (prod) |
| Payments | Simulated gateway now; PayMongo test mode later (GCash, Maya, QR Ph) |
| Frontend | React 19 + Vite (JavaScript) in `frontend/`. The old plain HTML pages in `src/main/resources/static` are being moved over to React. |
| Security | None yet (TODO: Spring Security + BCrypt) |

## How to run

Requirements: JDK 25 with `JAVA_HOME` pointing to it, and Node.js 20 or newer. Maven is not needed because the wrapper downloads it.

You need two terminals: one for the backend and one for the frontend.

```bash
# Terminal 1, project root: Spring Boot backend on http://localhost:8080
.\mvnw.cmd spring-boot:run        # Windows PowerShell (VS Code terminal)
./mvnw spring-boot:run            # Git Bash, macOS, Linux

# Terminal 2: React frontend on http://localhost:5173
cd frontend
npm install                       # only the first time
npm run dev
```

Open <http://localhost:5173> for the React app. While developing, Vite passes every `/api/...` request on to Spring Boot (see `frontend/vite.config.js`). The old HTML Quest Board is still at <http://localhost:8080> until it's moved to React.

### Trying the app

Log in with one of the sample accounts (the login page lists them while `npm run dev` runs). They all use the password `sidequest123`, and they only exist in the `dev` and `mysql` sample data.

| Account | Email | Try |
|---|---|---|
| Juan (student) | `juan.delacruz@cit.edu` | Quest Board, Request!, My Quests, Messages, reviews, Saved and Alerts |
| Mary, Carlo, Bea, Paolo, Jamie | `mary.mendoza@cit.edu` and so on | The other side of Juan's quests and chats |
| Nico (new, `PENDING`) | `nico.santos@cit.edu` | Verify my ID; posting and accepting are blocked until it's approved |
| SideQuest Admin | `admin@cit.edu` | Approvals, Reports, Users and Student IDs |

Or create your own account on **Create an account** with any `@cit.edu` email. It starts `PENDING`: upload an ID photo link, log in as the admin, approve it on **Student IDs**, and log back in.

The full quest lifecycle: post a quest (costs energy) → the admin approves it (followers of its category get an alert) → another student presses **Request!** → the quest giver pays into escrow on **My Quests** (GCash, Maya or QR Ph, simulated) → the adventurer marks it done → the quest giver confirms, which releases the reward minus 10% → both review each other. The finished quest can then be reposted. `QuestLifecycleFlowTest` runs the same steps through the API.

The backend uses the `dev` profile: an H2 database that resets on every restart, filled with sample data.

Run the tests with `./mvnw test`.

### Running on Supabase (optional)

The `supabase` profile uses our Supabase database (PostgreSQL) instead of H2, so the data stays between restarts and the rows show up in Supabase's Table Editor.

1. Copy `.env.example` to `.env` (next to `pom.xml`) and fill in the three `SUPABASE_` values from Supabase: your project > **Connect** > **Session pooler**. `.env` is git-ignored, so the password is never committed.
2. Run:

```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=supabase"
```

Hibernate creates the tables in a schema called `sidequest`, not `public` (Supabase puts `public` on a public web API, which we don't use). The sample data is added the first time, when the `users` table is empty. In the Table Editor, switch the schema to `sidequest`. The web app (`npm run dev` in `frontend`) works the same on top of it.

### Seeing the ERD in MySQL Workbench (optional)

The `mysql` profile uses a local MySQL server instead of H2, so MySQL Workbench can draw the ERD from the real tables. You need MySQL Server 8 running on port 3306.

```powershell
$env:MYSQL_PASSWORD="your MySQL root password"   # never put it in a file
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=mysql"
```

Hibernate creates the `sidequest` schema, all 16 tables and their foreign keys, and the sample data is added. Set `MYSQL_DB` to use another schema name, and `MYSQL_USER` if you don't log in as `root`. Then in Workbench: **Database → Reverse Engineer**, connect, tick `sidequest`, and finish. The EER diagram shows every table with its relationship lines.

| URL | What it shows |
|---|---|
| `/` | Quest Board ("Near you"): search, location, size and category filters |
| `/quest.html?id=1` | Quest details: what is needed, reward, payout after commission |
| `GET /api/health` | `{"status":"ok","app":"SideQuest/s"}` |
| `POST /api/auth/register` | Sign up. Body: `{"email": "ana.reyes@cit.edu", "studentId": "25-1234-567", "fullName": "Ana Reyes", "password": "...", "program": "BSIT", "yearLevel": 1, "preferredLocation": "Library"}`. Only `@cit.edu` emails; the password is hashed with BCrypt; the account starts `PENDING`. Errors: 400, 409 (email or student ID taken) |
| `POST /api/auth/login` | `{"email": "...", "password": "..."}` → the account. Errors: 400 (wrong email or password, or banned). No tokens yet: the frontend keeps the user id |
| `GET /api/users/{id}`, `PUT /api/users/{id}` | Your account with live energy and Guild Pass status; edit name, program, year level and preferred location |
| `GET /api/quests` | Open quests that haven't passed their deadline. Filters: `q`, `categoryId`, `size` (`SMALL`, `MEDIUM`, `LARGE`), `location`, `minReward`, `maxReward` |
| `GET /api/quests/{id}` | One quest with poster, reward and payout |
| `GET /api/quests/posted?userId=1` | Every quest the student posted, any status |
| `POST /api/quests` | Post a quest: `{"userId", "categoryId", "title", "description", "size", "reward", "location", "deadline"}`. The reward must fit the size, the deadline must be in the future, the account must be `ACTIVE`, and it costs 1 to 3 energy. Saved as `PENDING` for the admin |
| `PUT /api/quests/{id}` | Edit your quest before someone accepts it (same body; the size can't change). It goes back to `PENDING` |
| `POST /api/quests/{id}/cancel` | Cancel your `PENDING` or `OPEN` quest. Body: `{"userId": 1}` |
| `POST /api/quests/{id}/repost` | Post a `COMPLETED`, `EXPIRED` or `CANCELLED` quest again. Body: `{"userId": 1, "deadline": "..."}`. Costs energy like posting |
| `GET/POST/DELETE /api/saved-quests` | Saved quests: `?userId=`, body `{"userId", "questId"}`, `?userId=&questId=` |
| `GET/POST/DELETE /api/category-follows` | Followed categories; approving a quest alerts its followers |
| `GET /api/notifications?userId=1`, `POST /api/notifications/read` | Alerts, newest first; mark them all read with `{"userId": 1}` |
| `POST /api/acceptances` | Request! `{"questId", "adventurerId"}`: an `OPEN` quest that isn't yours, `ACTIVE` account, 1 energy. The quest becomes `IN_PROGRESS` |
| `POST /api/acceptances/{id}/fund` | The quest giver pays reward + fee (GCash 2.5%, Maya 2%, QR Ph 1.5%, stand-in rates) into escrow: `{"userId", "method"}` |
| `POST /api/acceptances/{id}/done` | The adventurer marks it done: `{"userId"}` |
| `POST /api/acceptances/{id}/confirm` | The quest giver confirms: the reward is released minus 10%, the adventurer gets +1 energy and +10 rank points |
| `POST /api/acceptances/{id}/cancel` | Either side, before it's marked done. A funded quest is refunded. If the adventurer backs out the quest reopens; if the giver cancels it's cancelled |
| `POST /api/guild-pass` | ₱49 for 30 days (cap 20, no ads): `{"userId", "method"}` |
| `GET /api/energy-history?userId=`, `GET /api/payments?userId=` | Energy changes and payments, newest first |
| `GET /api/categories` | Quest categories |
| `GET /api/quest-sizes` | Reward range and energy cost per size |
| `GET /api/users` | Users with live energy (never the password hash) |
| `GET /api/acceptances` | Quest acceptances with the escrow payment and who already reviewed; `?userId=` for one student's (as adventurer or quest giver) |
| `POST /api/verifications` | A pending student submits their ID photo. Body: `{"userId": 8, "idPhotoUrl": "/uploads/ids/25-1007-107.jpg"}`. Errors: 400 (account not pending or invalid body), 404, 409 (one is already waiting) |
| `GET /api/verifications` | The admin's student ID queue, oldest first. `?status=` `PENDING` (default), `APPROVED` or `REJECTED` |
| `POST /api/verifications/{id}/approve` | The admin approves the ID and the account becomes `ACTIVE`. Body: `{"adminId": 7}`. Errors: 400 (not an admin), 404, 409 (already reviewed) |
| `POST /api/verifications/{id}/reject` | The admin rejects the ID; the account stays `PENDING` so the student can resubmit. Same body and errors |
| `GET /api/profiles/{userId}` | Public profile: account status and a `verified` badge, program, guild rank with progress to the next rank, average rating and reviews received (no email or student ID) |
| `POST /api/reviews` | Review the other side of a completed quest. Body: `{"acceptanceId": 3, "reviewerId": 1, "rating": 5, "comment": "..."}`. 4 or 5 stars gives the reviewed person +5 rank points. Errors: 400 (rule broken or invalid body), 404, 409 (already reviewed) |
| `POST /api/reports` | Report a quest or a user, or open a dispute about an accepted quest. Body: `{"reporterId": 4, "targetType": "QUEST", "targetId": 4, "reason": "..."}`; `targetType` is `QUEST`, `USER` or `ACCEPTANCE` (a dispute, only for the quest giver or the adventurer). Errors: 400 (account not active, reporting yourself or your own quest, or invalid body), 404, 409 (your earlier report on it is still open) |
| `GET /api/reports` | The admin's report queue, oldest first. `?status=` `OPEN` (default), `UNDER_REVIEW`, `RESOLVED` or `DISMISSED`; add `&targetType=ACCEPTANCE` for disputes only |
| `POST /api/reports/{id}/review` | The admin opens an `OPEN` report and it becomes `UNDER_REVIEW`. Body: `{"adminId": 7}`. Errors: 400 (not an admin), 404, 409 (not open) |
| `POST /api/reports/{id}/resolve` | The report was valid and handled: `RESOLVED`, with the admin saved in `resolved_by`. Same body. Errors: 400, 404, 409 (already resolved or dismissed) |
| `POST /api/reports/{id}/dismiss` | The report wasn't a real problem: `DISMISSED`. Same body and errors |
| `GET /api/admin/quests` | The admin's quest approval queue, oldest first, with the poster's real name. `?status=` `PENDING` (default) or any other quest status, e.g. `REJECTED` |
| `POST /api/admin/quests/{id}/approve` | `PENDING` → `OPEN`: the quest goes on the Quest Board and the quest giver gets a `QUEST_APPROVED` notification. Body: `{"adminId": 7}`. Errors: 400 (not an admin, or the deadline already passed), 404, 409 (not pending) |
| `POST /api/admin/quests/{id}/reject` | `PENDING` → `REJECTED`: the posting energy (1, 2 or 3 by size) is refunded up to the cap and saved in `energy_transactions`, and the quest giver gets a `QUEST_REJECTED` notification with the reason. Body: `{"adminId": 7, "reason": "..."}` (up to 250 characters). Errors: 400, 404, 409 |
| `GET /api/admin/users` | The admin's Users page, A to Z, with student ID, email and status. `?status=` `SUSPENDED`, `BANNED`, `ACTIVE` or `PENDING` to filter. Errors: 400 (unknown status) |
| `POST /api/admin/users/{id}/suspend` | `ACTIVE` → `SUSPENDED` until an admin reinstates them. Body: `{"adminId": 7, "reason": "..."}` (up to 250 characters). Returns the user with `previousStatus` and `reason`. Errors: 400 (not an admin, the target is an admin, blank reason), 404, 409 (not active, or not verified yet) |
| `POST /api/admin/users/{id}/ban` | `ACTIVE` or `SUSPENDED` → `BANNED`. Same body and errors as suspend |
| `POST /api/admin/users/{id}/reinstate` | `SUSPENDED` or `BANNED` → `ACTIVE`. Body: `{"adminId": 7}`. Errors: 400, 404, 409 (already active, or not verified yet) |
| `GET /api/messages/conversations?userId=1` | The Messages page's list: one chat per quest the student is in (as quest giver or adventurer), newest first, with the other person, the last message, `unreadCount`, and `closed` (read-only after a cancel or refund). Errors: 400 (missing `userId`), 404 |
| `GET /api/messages?questId=9&userId=1` | One chat, oldest message first. Only the quest giver and the adventurer can read it; an admin can too, to check a dispute. Errors: 400 (not in this chat, or nobody accepted the quest yet), 404 |
| `POST /api/messages` | Send a message. Body: `{"questId": 9, "senderId": 1, "body": "..."}` (up to 2000 characters). Only the quest giver and the current adventurer, and only active accounts. Errors: 400, 404, 409 (the acceptance was cancelled or refunded, so the chat is closed) |
| `POST /api/messages/read` | Opening a chat marks the other person's messages as read and clears the badge. Body: `{"questId": 9, "userId": 1}`. Returns `{"questId": 9, "markedRead": 1}`. Errors: 400, 404 |
| `/h2-console` | Database console: JDBC URL `jdbc:h2:mem:sidequest`, user `sa`, no password |

### Sample data (dev profile only)

`DevDataSeeder` adds 7 students and 1 admin, 6 categories, 7 open quests (one is a repost of a finished quest), 2 quests waiting for admin review (Juan's is fine; Bea's asks someone to answer a graded quiz, so it's one to reject), 1 quest in progress, and 3 completed quests with reviews (so profiles have reviews to show). Nico is a new student whose account is `PENDING`, with his student ID waiting in the admin's queue; Juan's ID was already approved. The admin's report queue has a quest report and a dispute, plus one user report that was already resolved. Juan has chats with Carlo (1 unread, about the same disagreement as Carlo's dispute), Mary and Jamie, and an empty one with Paolo. Names and quests follow the Figma prototype. Each student has sample rank points so every rank shows up, from Bea (Recruit) to Jamie (Legend); Juan is a Squire, like the Figma profile. Every sample account's password is `sidequest123` (hashed with BCrypt); these are not real accounts.

## Workbook rules in the code

| Rule | Where |
|---|---|
| Sizes: Small ₱30–99 (1 energy), Medium ₱100–249 (2), Large ₱250–500 (3) | `quest/entity/QuestSize` |
| Energy: cap 10 (free) or 20 (Guild Pass), +1 every 30 minutes, accepting costs 1, completing gives 1 back | `transaction/service/EnergyRules` |
| 10% commission taken when the reward is released; Guild Pass ₱49/month | `transaction/service/RewardRules` |
| Payment provider interface (charge, refund) | `transaction/gateway/PaymentGateway` |
| Guild ranks: Recruit 0, Page 30, Squire 80, Knight 160, Champion 300, Legend 500 points (team decision, not in the workbook) | `community/entity/Rank` |
| Rank points: +10 to the adventurer per completed quest, +5 for receiving a 4 or 5 star review | `community/service/GuildRankRules` |

These rules have unit tests in `src/test`.

### Status values

Student IDs: `PENDING` → `APPROVED` (the account becomes `ACTIVE`) or `REJECTED` (the student can submit again).

Quests: `PENDING` (waiting for admin) → `OPEN` (on the board) → `IN_PROGRESS` → `COMPLETED`, or `CANCELLED`, `REJECTED`, `EXPIRED`.

Acceptances (the escrow steps): `ACCEPTED` → `FUNDED` → `DONE` → `COMPLETED`, or `DISPUTED`, `CANCELLED`, `REFUNDED`.

Accounts: `PENDING` (student ID not checked yet) → `ACTIVE` → `SUSPENDED` or `BANNED`, and back to `ACTIVE` when an admin reinstates them. Only `ACTIVE` accounts can send messages, file reports or write reviews, and an admin can't approve a quest whose giver isn't `ACTIVE`. The reason for a suspension or ban is in the response and the server log, since the ERD has no column for it.

Messages: one private chat per quest, between the quest giver and the adventurer of its newest acceptance. If an adventurer cancels and someone else accepts, the new adventurer takes over the chat and doesn't see the earlier adventurer's messages. `read_at` is empty until the other person opens the chat.

## Package layout

Base package `com.sidequest`. Each feature package has `entity/`, `repository/`, `service/`, `controller/` and `dto/`.

```
com.sidequest
├── account       users, profiles, student_verifications
├── quest         categories, quests (+ reposted_from_id), quest_photos
├── discovery     saved_quests, category_follows, notifications
├── transaction   quest_acceptances, payments, energy_transactions, gateway/
├── community     guild_ranks, messages, reviews
├── admin         reports
└── common        config (DevDataSeeder), web (health, errors)
```

Conventions:

- Controllers return DTOs (Java records), never entities. `passwordHash` is never exposed.
- Errors are JSON: `{"error": "..."}`. Throw `NotFoundException` (404), `BadRequestException` (400) or `ConflictException` (409) from `common/web`; `@Valid` failures also become 400.
- All relationships are `LAZY` and `spring.jpa.open-in-view=false`, so DTOs are built inside `@Transactional` service methods.
- Table and column names follow the ERD exactly (`users`, `poster_id`, `is_read`, ...).

## Deploying (later)

The workbook plans Render (web service + PostgreSQL). Set these environment variables on the server:

| Variable | Example |
|---|---|
| `SPRING_PROFILES_ACTIVE` | `prod` |
| `DB_URL` | `jdbc:postgresql://<host>:5432/sidequest` |
| `DB_USERNAME`, `DB_PASSWORD` | from the Render database page |

Never commit real passwords. `.env` files are git-ignored.

## Open questions

- Energy isn't refunded when a quest or an acceptance is cancelled (only when an admin rejects a quest). A funded quest is refunded in full. Confirm with the team.
- What happens if a quest giver never funds an accepted quest (today the adventurer can back out).
- Whether a suspended or banned student gets a notification with the reason (needs a new `NotificationType`), and what happens to their open quests and acceptances.

## TODO

- Spring Security sessions or JWT, and admin-only endpoints. Sign-up and login exist, but the API still trusts the `userId` in each request
- PayMongo test-mode gateway (payments use the simulated gateway)
- Uploading ID and quest photos (today a link is pasted)
- ERD: add `read_at` to `messages`, and `gateway_reference` and `created_at` to `payments` (added in the code)
