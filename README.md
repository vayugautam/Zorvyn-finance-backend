# Finance Dashboard API

## Overview
A robust and lightweight REST API backend for a Finance Dashboard. This system provides strict dual-layer role-based access control handling secure authentication, hierarchical user administration, analytical metric aggregations, and resilient record management complete with soft-deletion and pagination semantics.

## Tech Stack
* **Node.js + Express**: Acts as the rapid foundational routing layer minimizing boilerplate while scaling standard middleware effectively.
* **SQLite (`better-sqlite3`)**: Zero-configuration, local database engine ideal for rapid deployments and embedded analytics avoiding external network latencies.
* **JWT (`jsonwebtoken`)**: Offers completely stateless, self-validating credentials handling horizontal scales securely.
* **Zod**: Validates untrusted payload shapes directly avoiding nested try/catch layers across the controller spectrum effectively.
* **bcryptjs**: Used to obscure passwords uniformly employing salt generation organically preventing offline dictionary attacks natively.

## Setup & Installation
Follow these exact steps descending into an active development session:

1. Clone your relative path:
   ```bash
   git clone <repository_url>
   cd finance-backend
   ```
2. Install standard dependencies:
   ```bash
   npm install
   ```
3. Prepare the environmental configuration:
   ```bash
   cp .env.example .env
   ```
4. Initiate and seed the SQLite schema containing dummy analytics:
   ```bash
   node src/db/seed.js
   ```
5. Launch the live-reloading execution module:
   ```bash
   npm run dev
   ```

## Demo Credentials
Use these defaults seeded organically into your schema for testing:

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@finance.com` | `Admin@123` |
| **Analyst**| `analyst@finance.com`| `Analyst@123` |
| **Viewer** | `viewer@finance.com` | `Viewer@123` |

## API Reference

### Auth
* **`POST /api/auth/register`** *(Public)*  
  Registers a standard user.  
  Body: `{ "name": "Vayu", "email": "test@test.com", "password": "secure123" }`
* **`POST /api/auth/login`** *(Public)*  
  Generates a 24-hour authentication JWT token.  
  Body: `{ "email": "admin@finance.com", "password": "Admin@123" }`

### Users
* **`GET /api/users`** *(Admin)*  
  Retrieves all registered non-deleted users (optional query: `?status=active`).
* **`GET /api/users/:id`** *(Admin)*  
  Extracts specific user attributes natively.
* **`PATCH /api/users/:id/role`** *(Admin)*  
  Binds permissions to standard domains.  
  Body: `{ "role": "analyst" }`
* **`PATCH /api/users/:id/status`** *(Admin)*  
  Inactivates targeted user structures globally natively.  
  Body: `{ "status": "inactive" }`
* **`DELETE /api/users/:id`** *(Admin)*  
  Immediately commits an unrecoverable hard deletion locally against the specified entry context.

### Records
* **`GET /api/records`** *(Viewer, Analyst, Admin)*  
  Queries explicitly targeted pagination blocks mapped conditionally.  
  Example: `/api/records?type=expense&page=1&limit=20`
* **`GET /api/records/:id`** *(Viewer, Analyst, Admin)*  
  Identifies independent explicitly captured transaction sets identically natively. 
* **`POST /api/records`** *(Admin)*  
  Creates a distinct transaction explicit logging.  
  Body: `{ "amount": 2500, "type": "income", "category": "Salary", "date": "2026-03-12" }`
* **`PUT /api/records/:id`** *(Admin)*  
  Partially overrides distinct recorded parameters securely. 
* **`DELETE /api/records/:id`** *(Admin)*  
  Silences target metadata visually soft deleting effectively.

### Dashboard
* **`GET /api/dashboard/summary`** *(Viewer, Analyst, Admin)*  
  Condenses income/expense aggregations revealing pure net balance semantics safely.
* **`GET /api/dashboard/categories`** *(Viewer, Analyst, Admin)*  
  Identifies isolated grouping segments capturing raw expenditures explicitly filtering (`?type=...`).
* **`GET /api/dashboard/trends`** *(Viewer, Analyst, Admin)*  
  Organizes periodic chronologies cleanly extracting ascending YYYY-MM chronological matrices natively.
* **`GET /api/dashboard/recent`** *(Viewer, Analyst, Admin)*  
  Identifies strictly the 10 most recent chronologically executed valid distinct events organically.

## Access Control Matrix

| Endpoint / Domain | Public | Viewer | Analyst | Admin |
|:---:|:---:|:---:|:---:|:---:|
| **Auth** (Login/Register) | ✅ | ✅ | ✅ | ✅ |
| **Users** (View/Edit DB) | ❌ | ❌ | ❌ | ✅ |
| **Records** (Read Queries) | ❌ | ✅ | ✅ | ✅ |
| **Records** (Write/Delete)| ❌ | ❌ | ❌ | ✅ |
| **Dashboard Analytics** | ❌ | ✅ | ✅ | ✅ |

## Design Decisions
* **Why SQLite (`better-sqlite3`)**: Bypasses the requirement of standalone database clusters running locally on minimal architecture gracefully. Synchronous speeds actually bypass arbitrary IO constraints effortlessly on simpler monolithic projects natively.
* **Why Soft Deletes**: Accounting integrity dictates that analytics logs rarely disappear uniformly; standard soft resets maintain relational safety without violating active aggregation queries arbitrarily natively.
* **Why Zod for Validation**: Protects nested routing explicitly mapping errors predictably down to independent payload properties, cleanly separating pure routing structures from validation business logic dynamically. 
* **Structuring JWT**: Existed explicitly independently isolated as a `Bearer` authorization scheme guaranteeing self-verifying scalable user identity mappings carrying its own `id` & `role` signatures securely avoiding database reads on consecutive queries implicitly. 
* **Centralized Error Handling**: Express allows trapping all arbitrary synchronous and asynchronous failures gracefully terminating into `res.status(500)` or matching strictly structured custom HTTP blocks directly yielding universal uniform JSON signatures natively avoiding repetition natively.

## Assumptions Made
* **Time Zones**: Standard transaction boundaries rest upon absolute standardized date stamps (`YYYY-MM-DD`) operating securely stripped away from complex UTC offset overlaps directly mapping localized user views perfectly accurately visually natively.
* **Monolithic Operation**: Scalability resides within local SSD read/write bounds smoothly satisfying arbitrary internal dashboard constraints explicitly safely efficiently avoiding immediate distinct distributed boundaries gracefully dynamically! 
* **Permissions Scope**: Role inheritance implicitly assumes distinct mapping—a `viewer` essentially cannot bypass arbitrary isolated dashboard read parameters seamlessly. 
* **Registration Openness**: Arbitrary identities could freely hit the `/register` point directly assigning independent baseline `viewer` permissions seamlessly smoothly gracefully securely directly natively. 

## Future Improvements
Given more time securely, the implementation could easily integrate:
1. **Refresh JWT Tokens**: Separating independent continuous sessions tracking explicitly gracefully effectively securely tracking distinct boundaries natively. 
2. **Audit Logging**: Catching arbitrary explicit explicit direct mutable `/users` or `/records` modifications internally into `System Logs` tables.
3. **Advanced Rate Limiting**: Mitigating explicit direct continuous dictionary attacks targeting the independent public `/auth/login` point globally using `express-rate-limit`. 
4. **Data Exporters**: Extracting explicitly filtered conditionally matched transaction bounds natively cleanly compiling standard independent `.csv` mappings correctly easily easily. 
5. **Caching Layers**: Applying explicit `Redis` mapping efficiently handling `dashboard` continuous repetitive analytics directly reducing redundant calculations cleanly dynamically smoothly.
