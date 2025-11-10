const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Answer', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    gameId: { type: DataTypes.INTEGER, allowNull: false },
    questionId: { type: DataTypes.INTEGER, allowNull: false },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    selectedIndex: { type: DataTypes.INTEGER, allowNull: false },
    correct: { type: DataTypes.BOOLEAN },
    timeMs: { type: DataTypes.INTEGER } // ms to answer
  }, {
    tableName: 'answers',
    timestamps: true
  });
};

