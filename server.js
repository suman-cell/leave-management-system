const express = require("express");
const cors = require("cors");

const app = express();

const db = require("./db");
const bcrypt = require("bcrypt");

app.use(express.json());
app.use(cors());

app.get("/leaves", (req, res) => {
  db.query("SELECT * FROM leaves", (err, results) => {
    if (err) {
      console.log(err);
      return res.send("Error fetching leaves ❌");
    }
    res.send(results);
  });
});

// test route
app.get("/", (req, res) => {
  res.send("Server running 🚀");
});

// REGISTER API (REAL)
app.post("/register", async (req, res) => {
  const { name, email, password, role } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
    [name, email, hashedPassword, role],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.send("Error inserting user ❌");
      }
      res.send("User registered successfully ✅");
    }
  );
});

app.listen(3000, () => {
  console.log("Server started on port 3000");
});

app.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) {
        console.log(err);
        return res.send("Error ❌");
      }

      if (results.length === 0) {
        return res.send("User not found ❌");
      }

      const user = results[0];

      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        return res.send("Wrong password ❌");
      }

      res.send({
        message: "Login success ✅",
        user: user
      });
    }
  );
});

app.post("/apply-leave", (req, res) => {
  const { user_id, leave_type, start_date, end_date, reason } = req.body;

  db.query(
    "INSERT INTO leaves (user_id, leave_type, start_date, end_date, reason) VALUES (?, ?, ?, ?, ?)",
    [user_id, leave_type, start_date, end_date, reason],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.send("Error applying leave ❌");
      }
      res.send("Leave applied successfully ✅");
    }
  );
});

