const express = require("express");
const app = express();
const sequelize = require("./config/sequelize");

app.use(express.json());

// Charger les modules de routes
app.use("/posts", require("./routes/posts"));
app.use("/", require("./routes/ecommerce"));

// Intercepteur d'erreur centralisé Sequelize
app.use((err, req, res, next) => {
  if (err.name === "SequelizeUniqueConstraintError") {
    return res
      .status(400)
      .json({ erreur: "Donnée dupliquée : cette entrée existe déjà." });
  }
  if (err.name === "SequelizeForeignKeyConstraintError") {
    return res
      .status(409)
      .json({ erreur: "Violation de contrainte d'intégrité relationnelle." });
  }
  if (err.name === "SequelizeValidationError") {
    return res.status(400).json({ erreur: err.errors.map((e) => e.message) });
  }

  console.error(err);
  res
    .status(500)
    .json({
      erreur: "Une anomalie critique s'est produite sur l'infrastructure ORM",
    });
});

const PORT = process.env.PORT || 3000;

// Synchronisation automatique et démarrage
sequelize.sync({ alter: true }).then(() => {
  console.log("✅ Base de données synchronisée avec succès via alter.");
  app.listen(PORT, () =>
    console.log(`🚀 Serveur actif sur http://localhost:${PORT}`),
  );
});
