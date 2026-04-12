const express = require("express");
const Lead = require("../models/Lead");
const { randomUUID } = require("crypto");

const router = express.Router();
const adminKey = process.env.ADMIN_KEY;
const useInMemoryDb = process.env.USE_IN_MEMORY_DB === "true";
const memoryLeads = [];

function requireAdmin(req, res, next) {
  if (!adminKey) {
    return next();
  }

  const requestKey = req.header("x-admin-key");
  if (requestKey !== adminKey) {
    return res.status(401).json({ message: "Unauthorized: invalid admin key." });
  }

  next();
}

router.get("/", async (_req, res) => {
  try {
    if (useInMemoryDb) {
      return res.json(memoryLeads);
    }

    const leads = await Lead.find().sort({ createdAt: -1 });
    res.json(leads);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch leads." });
  }
});

router.post("/", requireAdmin, async (req, res) => {
  try {
    const { name, email, source } = req.body;

    if (!name || !email || !source) {
      return res
        .status(400)
        .json({ message: "name, email, and source are required." });
    }

    if (useInMemoryDb) {
      const now = new Date().toISOString();
      const lead = {
        _id: randomUUID(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        source: source.trim(),
        status: "new",
        notes: [],
        createdAt: now,
        updatedAt: now,
      };
      memoryLeads.unshift(lead);
      return res.status(201).json(lead);
    }

    const lead = await Lead.create({ name, email, source });
    res.status(201).json(lead);
  } catch (error) {
    res.status(500).json({ message: "Failed to create lead." });
  }
});

router.patch("/:id/status", requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!["new", "contacted", "converted"].includes(status)) {
      return res.status(400).json({ message: "Invalid status." });
    }

    if (useInMemoryDb) {
      const lead = memoryLeads.find((item) => item._id === req.params.id);
      if (!lead) {
        return res.status(404).json({ message: "Lead not found." });
      }
      lead.status = status;
      lead.updatedAt = new Date().toISOString();
      return res.json(lead);
    }

    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!lead) {
      return res.status(404).json({ message: "Lead not found." });
    }

    res.json(lead);
  } catch (error) {
    res.status(500).json({ message: "Failed to update status." });
  }
});

router.post("/:id/notes", requireAdmin, async (req, res) => {
  try {
    const { text, followUpDate } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Note text is required." });
    }

    if (useInMemoryDb) {
      const lead = memoryLeads.find((item) => item._id === req.params.id);
      if (!lead) {
        return res.status(404).json({ message: "Lead not found." });
      }

      const note = {
        _id: randomUUID(),
        text: text.trim(),
        followUpDate: followUpDate || null,
        createdAt: new Date().toISOString(),
      };

      lead.notes.push(note);
      lead.updatedAt = new Date().toISOString();
      return res.status(201).json(lead);
    }

    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: "Lead not found." });
    }

    lead.notes.push({
      text: text.trim(),
      followUpDate: followUpDate || null,
    });

    await lead.save();
    res.status(201).json(lead);
  } catch (error) {
    res.status(500).json({ message: "Failed to add note." });
  }
});

module.exports = router;
