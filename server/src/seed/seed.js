require('dotenv').config();
const { seedIfEmpty } = require('./seedData');

seedIfEmpty();
console.log('Database initialized and seeded successfully.');
