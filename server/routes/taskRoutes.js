
const express = require('express');
const router = express.Router();
const Task = require('../models/Task');

// GET all tasks
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch tasks' });
  }
});

// ADD a task
router.post('/', async (req, res) => {
  try {
    const { title, description, priority, dueDate } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: 'Task title is required'
      });
    }

    if (dueDate && Number.isNaN(Date.parse(dueDate))) {
      return res.status(400).json({
        message: 'Please provide a valid due date'
      });
    }

    const task = await Task.create({
      title: title.trim(),
      description: description || '',
      priority: priority || 'Medium',
      dueDate: dueDate || null
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// UPDATE a task
router.patch('/:id', async (req, res) => {
  try {
    const allowedFields = [
      'title',
      'description',
      'priority',
      'dueDate',
      'done'
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (updates.title !== undefined) {
      if (typeof updates.title !== 'string' || !updates.title.trim()) {
        return res.status(400).json({
          message: 'Task title is required'
        });
      }
      updates.title = updates.title.trim();
    }

    if (
      updates.done !== undefined &&
      typeof updates.done !== 'boolean'
    ) {
      return res.status(400).json({
        message: 'Done must be true or false'
      });
    }

    if (
      updates.dueDate &&
      Number.isNaN(Date.parse(updates.dueDate))
    ) {
      return res.status(400).json({
        message: 'Please provide a valid due date'
      });
    }

    if (updates.dueDate === '') {
      updates.dueDate = null;
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      updates,
      { returnDocument: 'after', runValidators: true }
    );

    if (!task) {
      return res.status(404).json({
        message: 'Task not found'
      });
    }

    res.status(200).json(task);
  } catch (error) {
    const status = error.name === 'CastError' ? 400 : 400;
    res.status(status).json({ message: error.message });
  }
});

// DELETE a task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: 'Task not found'
      });
    }

    res.status(200).json({
      message: 'Task deleted successfully'
    });
  } catch (error) {
    const status = error.name === 'CastError' ? 400 : 500;
    res.status(status).json({
      message: 'Unable to delete task'
    });
  }
});

module.exports = router;
