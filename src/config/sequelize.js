const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    dialect: "mysql",
    logging: false, // Désactivation complète des logs SQL bruts
  },
);

sequelize
  .authenticate()
  .then(() => console.log("📁 Connexion Sequelize réussie avec MySQL."))
  .catch((err) =>
    console.error(
      "❌ Impossible de se connecter à la base via Sequelize:",
      err,
    ),
  );

module.exports = sequelize;
