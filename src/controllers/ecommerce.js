const { Product, Category, Order, OrderItem } = require("../models/ecommerce");
const sequelize = require("../config/sequelize");
const { Op } = require("sequelize");

async function createCategory(req, res, next) {
  try {
    const cat = await Category.create(req.body);
    res.status(201).json(cat);
  } catch (e) {
    next(e);
  }
}

async function listCategories(req, res, next) {
  try {
    res.json(await Category.findAll());
  } catch (e) {
    next(e);
  }
}

async function listProducts(req, res, next) {
  try {
    const { category, minPrice, maxPrice, page = 1 } = req.query;
    const condition = {};
    const limite = 5;
    const offset = (page - 1) * limite;

    if (category) condition.categoryId = category;
    if (minPrice || maxPrice) {
      condition.prix = {};
      if (minPrice) condition.prix[Op.gte] = parseFloat(minPrice);
      if (maxPrice) condition.prix[Op.lte] = parseFloat(maxPrice);
    }

    const totalItems = await Product.count({ where: condition });
    const data = await Product.findAll({
      where: condition,
      include: [{ model: Category, as: "categorie" }],
      limit: limite,
      offset: offset,
    });

    res.json({ totalItems, page: parseInt(page), limites: limite, data });
  } catch (e) {
    next(e);
  }
}

async function getProductById(req, res, next) {
  try {
    const prod = await Product.findByPk(req.params.id, {
      include: [{ model: Category, as: "categorie" }],
    });
    if (!prod) return res.status(404).json({ erreur: "Produit non trouvé" });
    res.json(prod);
  } catch (e) {
    next(e);
  }
}

async function createProduct(req, res, next) {
  try {
    const cat = await Category.findByPk(req.body.categoryId);
    if (!cat)
      return res.status(404).json({ erreur: "Catégorie spécifiée absente" });
    const nouveauProd = await Product.create(req.body);
    res.status(201).json(nouveauProd);
  } catch (e) {
    next(e);
  }
}

async function updateProduct(req, res, next) {
  try {
    const prod = await Product.findByPk(req.params.id);
    if (!prod) return res.status(404).json({ erreur: "Produit inexistant" });
    await prod.update(req.body);
    res.json(prod);
  } catch (e) {
    next(e);
  }
}

async function removeProduct(req, res, next) {
  try {
    const count = await OrderItem.count({
      where: { productId: req.params.id },
    });
    if (count > 0)
      return res.status(409).json({
        erreur:
          "Suppression impossible, produit présent dans des paniers de commandes actives",
      });

    await Product.destroy({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (e) {
    next(e);
  }
}

async function createOrder(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { userId, items } = req.body;
    let totalCommande = 0;
    const itemsAcreer = [];

    for (let item of items) {
      const produit = await Product.findByPk(item.productId, {
        transaction: t,
        lock: true,
      });
      if (!produit) {
        await t.rollback();
        return res
          .status(404)
          .json({ erreur: `Le produit d'ID ${item.productId} n'existe pas` });
      }

      if (produit.stock < item.quantite) {
        await t.rollback();
        return res.status(400).json({
          erreur: `Stock insuffisant pour le produit : ${produit.nom}`,
        });
      }

      const sousTotal = parseFloat(produit.prix) * item.quantite;
      totalCommande += sousTotal;

      await produit.update(
        { stock: produit.stock - item.quantite },
        { transaction: t },
      );

      itemsAcreer.push({
        productId: item.productId,
        quantite: item.quantite,
        prixUnitaire: produit.prix,
      });
    }

    const nouvelleCommande = await Order.create(
      {
        userId,
        total: totalCommande,
        status: "PENDING",
      },
      { transaction: t },
    );

    for (let baseItem of itemsAcreer) {
      baseItem.orderId = nouvelleCommande.id;
      await OrderItem.create(baseItem, { transaction: t });
    }

    await t.commit();
    res.status(201).json(
      await Order.findByPk(nouvelleCommande.id, {
        include: [{ model: OrderItem, as: "items" }],
      }),
    );
  } catch (e) {
    await t.rollback();
    next(e);
  }
}

async function getOrderDetails(req, res, next) {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
        {
          model: OrderItem,
          as: "items",
          include: [{ model: Product, as: "produit" }],
        },
      ],
    });
    if (!order) return res.status(404).json({ erreur: "Commande introuvable" });
    res.json(order);
  } catch (e) {
    next(e);
  }
}

module.exports = {
  createCategory,
  listCategories,
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  removeProduct,
  createOrder,
  getOrderDetails,
};
