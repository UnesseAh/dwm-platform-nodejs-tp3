const { DataTypes } = require("sequelize");
const sequelize = require("../../config/sequelize");

module.exports = sequelize.define(
  "OrderItem",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    quantite: { type: DataTypes.INTEGER, allowNull: false },
    prixUnitaire: {
      type: DataTypes.DECIMAL(10, 2),
      field: "prix_unitaire",
      allowNull: false,
    },
    orderId: { type: DataTypes.INTEGER, field: "order_id" },
    productId: { type: DataTypes.INTEGER, field: "product_id" },
  },
  { tableName: "order_items", timestamps: false },
);
