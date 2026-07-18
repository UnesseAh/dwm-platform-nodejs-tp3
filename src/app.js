const express = require("express");
const app = express();
const postsRouter = require("./routes/posts");
const pool = require("./config/db");

app.use(express.json());

app.use("/posts", postsRouter);

app.get("/users/:id/posts", require("./controllers/posts").getByUserId);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res
    .status(500)
    .json({ erreur: "Une erreur interne MySQL/Express est survenue" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Serveur actif sur le port : ${PORT}`));
