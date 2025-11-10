const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Quiz', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    isPublic: { type: DataTypes.BOOLEAN, defaultValue: true },
    ownerId: { type: DataTypes.INTEGER, allowNull: false }
  }, {
    tableName: 'quizzes',
    timestamps: true
  });
};
