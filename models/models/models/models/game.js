const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Game', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    quizId: { type: DataTypes.INTEGER, allowNull: false },
    hostId: { type: DataTypes.INTEGER }, // user who started the game
    joinCode: { type: DataTypes.STRING(8), unique: true },
    status: { type: DataTypes.ENUM('lobby', 'running', 'finished'), defaultValue: 'lobby' },
    currentQuestionIndex: { type: DataTypes.INTEGER, defaultValue: 0 },
    playersState: { type: DataTypes.JSONB, defaultValue: {} } // map of playerId -> {score, name, answered}
  }, {
    tableName: 'games',
    timestamps: true
  });
};
