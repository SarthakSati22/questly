const { Sequelize } = require('sequelize');
const config = require('../config/config');

const sequelize = new Sequelize(config.databaseUrl, {
  dialect: 'postgres',
  logging: false
});

// import models
const User = require('./user')(sequelize);
const Quiz = require('./quiz')(sequelize);
const Question = require('./question')(sequelize);
const Game = require('./game')(sequelize);
const Answer = require('./answer')(sequelize);

// associations
User.hasMany(Quiz, { foreignKey: 'ownerId' });
Quiz.belongsTo(User, { foreignKey: 'ownerId' });

Quiz.hasMany(Question, { foreignKey: 'quizId', onDelete: 'cascade' });
Question.belongsTo(Quiz, { foreignKey: 'quizId' });

Game.belongsTo(Quiz, { foreignKey: 'quizId' });
Quiz.hasMany(Game, { foreignKey: 'quizId' });

User.hasMany(Game, { as: 'playerGames', foreignKey: 'playerId' });
// A simple Answer model to store answers submitted in a game
Answer.belongsTo(User, { foreignKey: 'userId' });
Answer.belongsTo(Game, { foreignKey: 'gameId' });
Answer.belongsTo(Question, { foreignKey: 'questionId' });

module.exports = {
  sequelize,
  Sequelize,
  User,
  Quiz,
  Question,
  Game,
  Answer
};
