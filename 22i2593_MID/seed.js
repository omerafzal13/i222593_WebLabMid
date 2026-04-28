require('dotenv').config();
const mongoose = require('mongoose');
const Task = require('./models/task');
const Volunteer = require('./models/volunteers');

const tasks = [
  {
    title: 'Emergency Shelter Setup',
    description: 'Set up temporary shelters at the community center for displaced families. Need volunteers with construction and logistics experience.',
    priority: 'critical',
    status: 'active',
    minVolunteers: 8,
    requiredSkills: ['construction', 'logistics', 'first-aid'],
  },
  {
    title: 'Water Distribution Network',
    description: 'Organize and run clean water distribution points across three affected neighborhoods.',
    priority: 'critical',
    status: 'pending',
    minVolunteers: 5,
    requiredSkills: ['logistics', 'driving'],
  },
  {
    title: 'Medical Aid Station',
    description: 'Staff the emergency medical aid station at the high school gymnasium. Triage and basic first aid.',
    priority: 'high',
    status: 'active',
    minVolunteers: 4,
    requiredSkills: ['first-aid', 'medical', 'counseling'],
  },
  {
    title: 'Supply Inventory Management',
    description: 'Catalog and organize incoming relief supplies. Track distribution and maintain inventory records.',
    priority: 'medium',
    status: 'pending',
    minVolunteers: 2,
    requiredSkills: ['logistics', 'organization'],
  },
  {
    title: 'Communication Hub Operations',
    description: 'Run the communication hub to coordinate between field teams and the command center.',
    priority: 'high',
    status: 'pending',
    minVolunteers: 3,
    requiredSkills: ['communication', 'technology'],
  },
  {
    title: 'Debris Clearance Main Road',
    description: 'Clear debris from Main Street to restore emergency vehicle access between the hospital and shelter.',
    priority: 'critical',
    status: 'active',
    minVolunteers: 10,
    requiredSkills: ['construction', 'driving', 'heavy-equipment'],
  },
  {
    title: 'Family Reunification Center',
    description: 'Help families locate and reunite with displaced members. Manage the registration desk and information boards.',
    priority: 'high',
    status: 'pending',
    minVolunteers: 3,
    requiredSkills: ['counseling', 'communication', 'organization'],
  },
  {
    title: 'Food Preparation Kitchen',
    description: 'Prepare and serve hot meals at the community kitchen for up to 200 people per service.',
    priority: 'medium',
    status: 'completed',
    minVolunteers: 6,
    requiredSkills: ['cooking', 'food-safety'],
  },
];

const volunteers = [
  {
    name: 'Sarah Chen',
    email: 'sarah.chen@email.com',
    skills: ['first-aid', 'medical', 'counseling'],
    availability: 'available',
  },
  {
    name: 'Marcus Johnson',
    email: 'marcus.j@email.com',
    skills: ['construction', 'heavy-equipment', 'driving'],
    availability: 'available',
  },
  {
    name: 'Elena Rodriguez',
    email: 'elena.r@email.com',
    skills: ['logistics', 'organization', 'communication'],
    availability: 'available',
  },
  {
    name: 'David Kim',
    email: 'david.kim@email.com',
    skills: ['technology', 'communication', 'driving'],
    availability: 'available',
  },
  {
    name: 'Priya Patel',
    email: 'priya.p@email.com',
    skills: ['cooking', 'food-safety', 'first-aid'],
    availability: 'available',
  },
  {
    name: 'James O\'Brien',
    email: 'james.ob@email.com',
    skills: ['construction', 'logistics', 'driving'],
    availability: 'available',
  },
  {
    name: 'Aisha Mohammed',
    email: 'aisha.m@email.com',
    skills: ['counseling', 'communication', 'first-aid'],
    availability: 'available',
  },
  {
    name: 'Carlos Mendez',
    email: 'carlos.m@email.com',
    skills: ['heavy-equipment', 'construction', 'driving'],
    availability: 'available',
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/disaster-relief');
    console.log('Connected to MongoDB');

    await Task.deleteMany({});
    await Volunteer.deleteMany({});
    console.log('Cleared existing data');

    const createdVolunteers = await Volunteer.insertMany(volunteers);
    console.log(`Created ${createdVolunteers.length} volunteers`);

    // Assign some volunteers to tasks
    const taskDocs = tasks.map((t, i) => ({
      ...t,
      assignedVolunteers: i < 3 ? [createdVolunteers[i]._id] : [],
    }));

    const createdTasks = await Task.insertMany(taskDocs);
    console.log(`Created ${createdTasks.length} tasks`);

    // Update volunteer assigned tasks
    for (let i = 0; i < 3; i++) {
      createdVolunteers[i].assignedTasks.push(createdTasks[i]._id);
      createdVolunteers[i].availability = 'busy';
      await createdVolunteers[i].save();
    }

    console.log('Seed completed successfully');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
