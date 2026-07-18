const { Post, User, Comment } = require("../models");

async function getAll(req, res, next) {
  try {
    const posts = await Post.findAll({
      where: { publie: true },
      include: [{ model: User, as: "user", attributes: ["nom"] }],
      order: [["created_at", "DESC"]],
    });
    res.json(posts);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const post = await Post.findByPk(req.params.id, {
      include: [
        { model: User, as: "user", attributes: ["nom"] },
        {
          model: Comment,
          as: "comments",
          include: [{ model: User, as: "user", attributes: ["nom"] }],
        },
      ],
    });

    if (!post) {
      return res.status(404).json({ erreur: "Post introuvable" });
    }
    res.json(post);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { titre, contenu, user_id, publie } = req.body;
    const nouveauPost = await Post.create({
      titre,
      contenu,
      userId: user_id,
      publie: publie || false,
    });
    res.status(201).json(nouveauPost);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) {
      return res.status(404).json({ erreur: "Post introuvable" });
    }

    const count = await Comment.count({ where: { postId: post.id } });
    if (count > 0) {
      return res
        .status(409)
        .json({
          erreur: "Impossible de supprimer un post avec des commentaires",
        });
    }

    await post.destroy();
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, getById, create, remove };
