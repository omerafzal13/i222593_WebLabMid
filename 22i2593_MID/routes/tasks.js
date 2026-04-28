const express = require('express');
const router = express.Router();
const Task = require('../models/task');
const Volunteer = require('../models/volunteers');

// GET /api/tasks - return all tasks with assigned volunteers
router.get('/', async (req, res) => {
  try {
    const { priority } = req.query;
    const filter = {};
    if (priority) {
      filter.priority = priority;
    }

    const tasks = await Task.find(filter)
      .populate('assignedVolunteers', 'name skills availability')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tasks - create a new task
router.post('/', async (req, res) => {
  try {
    const { title, description, priority, minVolunteers, requiredSkills } = req.body;

    if (!title || title.trim().length < 5) {
      return res.status(400).json({ error: 'Title must be at least 5 characters' });
    }
    if (!description) {
      return res.status(400).json({ error: 'Description is required' });
    }

    const task = new Task({
      title: title.trim(),
      description: description.trim(),
      priority: priority || 'medium',
      minVolunteers: minVolunteers || 1,
      requiredSkills: requiredSkills || [],
    });

    const saved = await task.save();
    const populated = await Task.findById(saved._id).populate('assignedVolunteers', 'name skills availability');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/tasks/:id/status - advance status one step
router.patch('/:id/status', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const statusOrder = ['pending', 'active', 'completed'];
    const currentIndex = statusOrder.indexOf(task.status);

    if (currentIndex >= statusOrder.length - 1) {
      return res.status(400).json({ error: 'Task is already completed' });
    }

    task.status = statusOrder[currentIndex + 1];
    await task.save();

    const populated = await Task.findById(task._id).populate('assignedVolunteers', 'name skills availability');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/tasks/:id - delete task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Remove task from assigned volunteers
    await Volunteer.updateMany(
      { assignedTasks: req.params.id },
      { $pull: { assignedTasks: req.params.id } }
    );

    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tasks/:id/assign - assign a volunteer to a task
router.post('/:id/assign', async (req, res) => {
  try {
    const { volunteerId } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const volunteer = await Volunteer.findById(volunteerId);
    if (!volunteer) {
      return res.status(404).json({ error: 'Volunteer not found' });
    }

    if (task.assignedVolunteers.includes(volunteerId)) {
      return res.status(400).json({ error: 'Volunteer already assigned' });
    }

    task.assignedVolunteers.push(volunteerId);
    await task.save();

    volunteer.assignedTasks.push(task._id);
    volunteer.availability = 'busy';
    await volunteer.save();

    const populated = await Task.findById(task._id).populate('assignedVolunteers', 'name skills availability');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
