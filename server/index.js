import express from "express";
import cors from "cors";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  throw new Error("Set DATABASE_URL in .env before starting the Postgres API.");
}

// Keep dates as YYYY-MM-DD strings so time zones never shift a birthday.
pg.types.setTypeParser(1082, (value) => value);
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
pool.on("error", () => console.error("Database connection interrupted."));

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json({ limit: "20kb" }));

app.param("id", (req, res, next, id) => {
  if (!/^[1-9][0-9]*$/.test(id) || Number(id) > 2147483647) {
    return res.sendStatus(400);
  }
  next();
});

function readCustomer(req, res, next) {
  const { name, pan, dob, mobile, email, address, status } = req.body ?? {};
  const fields = [name, pan, dob, mobile, email, address, status];
  if (fields.some((value) => typeof value !== "string" || !value.trim())) {
    return res.sendStatus(400);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) return res.sendStatus(400);
  res.locals.fields = fields.map((value) => value.trim());
  next();
}

app.get("/customers", async (req, res) => {
  const { pan } = req.query;
  if (pan !== undefined && typeof pan !== "string") return res.sendStatus(400);
  const result =
    pan === undefined
      ? await pool.query("SELECT * FROM customers ORDER BY id")
      : await pool.query("SELECT * FROM customers WHERE pan = $1", [pan]);
  res.json(result.rows);
});

app.get("/customers/:id", async (req, res) => {
  const result = await pool.query("SELECT * FROM customers WHERE id = $1", [
    req.params.id,
  ]);
  if (!result.rowCount) return res.sendStatus(404);
  res.json(result.rows[0]);
});

app.post("/customers", readCustomer, async (req, res) => {
  const result = await pool.query(
    `INSERT INTO customers (name, pan, dob, mobile, email, address, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    res.locals.fields,
  );
  res.status(201).json(result.rows[0]);
});

app.put("/customers/:id", readCustomer, async (req, res) => {
  const result = await pool.query(
    `UPDATE customers SET name = $1, pan = $2, dob = $3, mobile = $4,
     email = $5, address = $6, status = $7 WHERE id = $8 RETURNING *`,
    [...res.locals.fields, req.params.id],
  );
  if (!result.rowCount) return res.sendStatus(404);
  res.json(result.rows[0]);
});

app.delete("/customers/:id", async (req, res) => {
  const result = await pool.query("DELETE FROM customers WHERE id = $1", [
    req.params.id,
  ]);
  if (!result.rowCount) return res.sendStatus(404);
  res.sendStatus(204);
});

// Express forwards failed async requests here. Keep SQL details private.
app.use((error, req, res, next) => {
  if (error.code === "23505") return res.sendStatus(409);
  if (["23514", "22007", "22008"].includes(error.code))
    return res.sendStatus(400);
  if (error.status === 400 || error.status === 413)
    return res.sendStatus(error.status);
  res.sendStatus(500);
});

await pool.query("SELECT id FROM customers LIMIT 0");
app.listen(process.env.PORT || 3001, "localhost", () => {
  console.log("Customer API ready on localhost.");
});
