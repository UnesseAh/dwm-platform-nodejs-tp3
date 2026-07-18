const { DataTypes } = require("sequelize");
const sequelize = require("../../config/sequelize");

module.exports = sequelize.define(
  "Category",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nom: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
  },
  { tableName: "categories", timestamps: false },
);
