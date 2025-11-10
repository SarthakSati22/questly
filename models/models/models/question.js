const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Question', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    quizId: { type: DataTypes.INTEGER, allowNull: false },
    text: { type: DataTypes.TEXT, allowNull: false },
    choices: { type: DataTypes.JSONB, allowNull: false }, // e.g. [{id:0, text:'A'}, ...]
    correctIndex: { type: DataTypes.INTEGER, allowNull: false },
    timeLimitSec: { type: DataTypes.INTEGER, defaultValue: 20 }
  }, {
    tableName: 'questions',
    timestamps: true
  });
};
