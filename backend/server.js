import express from "express";
import cors from "cors";
import uploadRoute from "./routes/uploadRoute.js";

const app = express();
app.use(cors());
app.use(express.json());

// Route
app.use("/api/upload", uploadRoute);

app.listen(5000, () => console.log("✅ Server running on port 5000"));
