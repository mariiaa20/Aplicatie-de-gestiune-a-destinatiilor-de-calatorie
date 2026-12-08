import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /categorii: lista comună de categorii, pentru select-ul din formular
router.get("/", async (req, res) => {
  const [rows] = await pool.query("SELECT id, nume FROM categorii ORDER BY id");
  res.json(rows);
});

export default router;
