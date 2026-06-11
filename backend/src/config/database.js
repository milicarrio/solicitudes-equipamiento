const { Sequelize } = require('sequelize');
const path = require('path');

const isTest = process.env.NODE_ENV === 'test';
const dbPath = path.join(__dirname, '../../database.sqlite');

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: isTest ? ':memory:' : dbPath,
    logging: false, // Cambiar a console.log para ver las consultas SQL en la terminal
});

module.exports = sequelize;