const Task = require('./models/task');
const Volunteer = require('./models/volunteers');

async function getStats() {
  const [activeTasks, criticalTasks, totalVolunteers, completedToday] = await Promise.all([
    Task.countDocuments({ status: 'active' }),
    Task.countDocuments({ priority: 'critical', status: { $ne: 'completed' } }),
    Volunteer.countDocuments(),
    Task.countDocuments({
      status: 'completed',
      updatedAt: {
        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
      },
    }),
  ]);

  return {
    activeTasks,
    criticalTasks,
    totalVolunteers,
    completedToday,
  };
}

module.exports = { getStats };
