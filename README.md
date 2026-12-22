# Customer management with Axios and Ant Design

A React and TypeScript exercise in centralized API service management. It extends
the [previous Customer Management project](https://github.com/kaakshayalakshmi/customer-management-antd).
The same screens work with JSON Server or an Express API backed by Neon Postgres.
Use fictional records only. This local demo has no user authentication.

## Start with JSON Server

1. Install Node.js 22.12 or newer and run `npm ci` in the project folder.
2. Copy `.env.example` to `.env`. Use `Copy-Item .env.example .env` in PowerShell
   or `cp .env.example .env` in a Mac or Linux terminal.
3. Run `npm run server` in one terminal.
4. Run `npm run dev` in another terminal. Open http://localhost:5173/customers.

JSON Server uses port 3001 and saves changes in db.json. The file starts with
empty customers and accounts arrays. This exercise manages customers only.
Run `npm run build` to check TypeScript and create the production build.

## Use Neon instead

1. Stop JSON Server. Both APIs use the same local port.
2. In your Neon project open Postgres database → SQL Editor. Run
   [schema.sql](server/schema.sql) once in the target database. It is safe to
   rerun for an existing matching table.
3. In Neon **Connect**, copy the Postgres connection string including its SSL
   settings into DATABASE_URL in your local .env. Keep VITE_API_BASE_URL set
   to http://localhost:3001. Only the server should read DATABASE_URL.
4. Run `npm run neon` and keep `npm run dev` running. Open the same localhost
   address. Create a fictional record and refresh the Customers table in Neon.

These data sources are separate. Switching servers does not migrate records.
Never publish .env or put credentials in any VITE_ variable. Restart the
corresponding process after changing environment settings.

## How the Neon connection works

React calls the local Express API through Axios. [database.js](server/database.js)
uses the Neon serverless driver over HTTPS for Neon and the pg driver for local
PostgreSQL. Both use the same parameterized queries. The server checks that it
can read the customers table before it starts accepting requests.

To verify a live connection, save a fictional customer in React. Run this query
in the Neon SQL Editor after creating, editing and deleting the record. Replace
the example PAN with the fictional PAN you used.

```sql
SELECT id, name, status FROM customers WHERE pan = 'ABCDE1234F';
```

Expect one row after creation, the same ID with the new name after editing,
and zero rows after deletion. Refresh React between steps to check persistence.

## Follow one request

1. CustomerForm validates the fields. The page passes the valid data to
   createCustomer in [customerService.ts](src/services/customerService.ts).
2. The service checks PAN uniqueness and sends POST /customers using the
   shared [Axios instance](src/services/api.ts).
3. The request interceptor sets headers. The response interceptor converts
   timeouts, connection failures and HTTP errors into readable messages.
4. The selected API saves the record. In Neon mode, [Express](server/index.js)
   uses parameterized SQL and the database enforces a unique PAN.
5. The form shows a success message. The directory uses
   [useCustomers](src/hooks/useCustomers.ts) to reload the list. Ant Design
   Spin indicates pending operations. Failures show an error message.

## API guide

| Operation | Request | Result |
| --- | --- | --- |
| List | GET /customers | Array of customers |
| View or load edit form | GET /customers/1 | One customer or 404 |
| Check PAN | GET /customers?pan=ABCDE1234F | Matching customers |
| Create | POST /customers | 201 and the saved record |
| Edit | PUT /customers/1 | Updated record with the same ID |
| Delete | DELETE /customers/1 | 200 on JSON Server, 204 on Express |

Search filters the loaded list by name, numeric ID, displayed ID or PAN.
POST and PUT take the same fields. The server assigns the ID.

```json
{
  "name": "Demo Person",
  "pan": "ABCDE1234F",
  "dob": "1998-03-20",
  "mobile": "9876543210",
  "email": "demo@example.com",
  "address": "Sample Street",
  "status": "Active"
}
```

## Manual checks

- Submit an empty form. Confirm errors appear without sending a save request.
- Create the example above. Search by name and PAN. Open View and close it.
- Try the same PAN again. Edit the existing name while keeping its PAN.
- Check that a customer younger than 18 cannot be saved.
- Cancel a deletion, then confirm one. Refresh to check persistence.
- Stop the API and refresh. Restart it and click Retry.
- Open /customers/999/edit with an unused ID to check the missing record message.
