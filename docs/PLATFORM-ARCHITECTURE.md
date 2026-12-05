# ICD platform architecture

## Data foundation
PostgreSQL is the system of record. Prisma provides typed database access. The schema separates agents, case files, one-time physical serials, activations, evidence, verdicts, achievements, products, orders and audit events.

## Security invariants
- Store password hashes only; never store plaintext passwords.
- Hash physical serial secrets before storage. Reveal a serial secret only once at production or fulfilment.
- A serial can activate only one agent and one case. Database unique constraints enforce one-time activation.
- Every protected case request must verify the authenticated agent's CaseActivation on the server. Hiding a link in the UI is not authorization.
- Only authorized reviewers may change a submitted verdict's review state or award XP.
- Audit sensitive operations, but never log passwords, session tokens or raw serial secrets.
- Validate all input on the server and use parameterized Prisma queries.

## Free-tier deployment
Choose a free PostgreSQL plan whose current terms fit the workload and do not require a payment card. Configure DATABASE_URL only in encrypted hosting environment settings. Never commit a real .env file.

## Current status
The schema and Prisma client are scaffolding only. No database has been provisioned, no migrations have been run, and no authentication, serial activation, role enforcement or live case access is active yet. Do not represent those features as operational until implemented and tested.
