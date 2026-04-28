const express = require('express');
const router = express.Router();
const Volunteer = require('../models/volunteers');

// GET /api/volunteers - return all volunteers
router.get('/', async (req, res) => {
  try {
    const volunteers = await Volunteer.find().populate('assignedTasks', 'title status');
    res.json(volunteers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/volunteers - register a new volunteer
router.post('/', async (req, res) => {
  try {
    const { name, email, skills, availability } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const volunteer = new Volunteer({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      skills: skills || [],
      availability: availability || 'available',
    });

    const saved = await volunteer.save();
    res.status(201).json(saved);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
