const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();
const leadsRouter = require("./routes/leads");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/mini_crm";
const useInMemoryDb = process.env.USE_IN_MEMORY_DB === "true";

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, message: "Mini CRM API is running." });
});

app.use("/api/leads", leadsRouter);

async function startServer() {
  if (useInMemoryDb) {
    app.listen(PORT, () => {
      console.log(
        `Server running on http://localhost:${PORT} (in-memory DB mode)`
      );
    });
    return;
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect MongoDB:", error.message);
    console.error("Tip: set USE_IN_MEMORY_DB=true in .env for local demo mode.");
    process.exit(1);
  }
}

startServer();
