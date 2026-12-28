# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep React routing and view components under `octofit-tracker/frontend/src`, with one shared API client that supports the relative `/api` base and `VITE_API_BASE_URL`. Each capability page will independently render loading, success, empty, and accessible error states.
- Logic tier decision: Keep Express route handlers thin and place validation, aggregation, and workout-selection behavior in `octofit-tracker/backend/src/services`. Routes will translate service failures into deliberate `4xx` or `5xx` responses and never expose Mongoose cast failures as `500` responses for invalid activity IDs.
- Data tier decision: Define Mongoose schemas and required fields in `octofit-tracker/backend/src/models`, link users and activities to teams, and keep seed behavior in `src/scripts/seed.ts`. Seeding must be idempotent and preserve unrelated existing records.
- Activity tracking approach: Validate both ObjectIds and referenced user/team existence before creating an activity. Store the submitted user, team, type, and minutes, compute positive points, and set `occurredAt` when the record is created.
- Team management approach: Require a non-empty team name and mascot, default members to an empty array, and expose submitted members through both create and list responses.
- Leaderboard approach: Aggregate activity points by team in the data layer or service layer, sort descending, and assign a 1-based rank to each team entry.
- Workout suggestions approach: Find the user by email, derive the user's current goal or most recent/repeated activity pattern, and select matching seeded workouts first. Return `404` for an unknown email and include a reason tied to the user's goal or activity.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Baseline: 4 of 5 tests failed because `User`, `Team`, `Activity`, and `Workout` required fields were not validated; the seed test passed.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Baseline: all 4 tests failed; activity and team creates returned `501`, the leaderboard returned no entries, and workout suggestions omitted the required reason.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Baseline: all 15 tests failed because the routes remained on the implementation-pending state and did not implement loading, populated, empty, or API-error rendering.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Run after data and API implementation to catch schema, route, and TypeScript integration errors.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Run after presentation implementation to verify route, component, API-client, and Vite integration types and bundling.
