const pool = require("../config/db");

async function getAll(req, res, next) {
  try {
    const query = `
            SELECT posts.*, users.nom AS auteur 
            FROM posts 
            JOIN users ON posts.user_id = users.id 
            WHERE posts.publie = TRUE 
            ORDER BY posts.created_at DESC
        `;
    const [rows] = await pool.query(query);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const id = parseInt(req.params.id);

    const postQuery = `
            SELECT posts.*, users.nom AS auteur 
            FROM posts 
            JOIN users ON posts.user_id = users.id 
            WHERE posts.id = ?
        `;
    const [posts] = await pool.query(postQuery, [id]);

    if (posts.length === 0) {
      return res.status(404).json({ erreur: "Post introuvable" });
    }

    const commentsQuery = `
            SELECT comments.*, users.nom AS commentateur 
            FROM comments 
            JOIN users ON comments.user_id = users.id 
            WHERE comments.post_id = ?
            ORDER BY comments.created_at ASC
        `;
    const [comments] = await pool.query(commentsQuery, [id]);

    res.json({ ...posts[0], commentaires: comments });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { titre, contenu, user_id, publie } = req.body;
    const estPublie = publie || false;

    const query = `INSERT INTO posts (titre, contenu, user_id, publie) VALUES (?, ?, ?, ?)`;
    const [result] = await pool.query(query, [
      titre,
      contenu,
      user_id,
      estPublie,
    ]);

    res.status(201).json({
      id: result.insertId,
      titre,
      contenu,
      user_id,
      publie: estPublie,
    });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const id = parseInt(req.params.id);

    const [countRows] = await pool.query(
      "SELECT COUNT(*) AS total FROM comments WHERE post_id = ?",
      [id],
    );

    if (countRows[0].total > 0) {
      return res.status(409).json({
        erreur: "Impossible de supprimer un post avec des commentaires",
      });
    }

    const [deleteResult] = await pool.query("DELETE FROM posts WHERE id = ?", [
      id,
    ]);
    if (deleteResult.affectedRows === 0) {
      return res.status(404).json({ erreur: "Post introuvable" });
    }

    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

async function getByUserId(req, res, next) {
  try {
    const userId = parseInt(req.params.id);
    const [rows] = await pool.query("SELECT * FROM posts WHERE user_id = ?", [
      userId,
    ]);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, getById, create, remove, getByUserId };
