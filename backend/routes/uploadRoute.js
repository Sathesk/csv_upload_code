import express from "express";
import multer from "multer";
import fs from "fs";
import csv from "csv-parser";
import pool from "../db.js";

const router = express.Router();

// Configure Multer for file uploads
const upload = multer({ dest: "uploads/" });

// POST /api/upload
router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const results = [];
    const headers = [];

    // Read the CSV file
    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on("headers", (headerList) => {
        // Store headers in case needed (optional)
        headers.push(...headerList);
      })
      .on("data", (data) => {
        // Push row values in column order
        results.push(Object.values(data));
      })
      .on("end", async () => {
        try {
          const connection = await pool.getConnection();

          const insertQuery = "INSERT INTO users (name, email, age) VALUES (?, ?, ?)";

          for (const rowValues of results) {
            // Insert based on column order
            // Example: CSV order = [name, email, age, ...others]
            const [name, email, age] = rowValues;

            await connection.execute(insertQuery, [name, email, age]);
          }

          connection.release();
          fs.unlinkSync(req.file.path); // delete temp file

          res.json({
            message: "CSV data uploaded successfully (based on column order)",
            rowsInserted: results.length,
          });
        } catch (err) {
          console.error("DB Error:", err);
          res.status(500).json({ message: "Database error", error: err.message });
        }
      });
  } catch (err) {
    console.error("Server Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;
