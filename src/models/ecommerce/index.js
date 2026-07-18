const Category = require("./Category");
const Product = require("./Product");
const Order = require("./Order");
const OrderItem = require("./OrderItem");

Category.hasMany(Product, { foreignKey: "categoryId", as: "produits" });
Product.belongsTo(Category, { foreignKey: "categoryId", as: "categorie" });

Order.hasMany(OrderItem, { foreignKey: "orderId", as: "items" });
OrderItem.belongsTo(Order, { foreignKey: "orderId", as: "commande" });

Product.hasMany(OrderItem, { foreignKey: "productId", as: "itemsCommande" });
OrderItem.belongsTo(Product, { foreignKey: "productId", as: "produit" });

module.exports = { Category, Product, Order, OrderItem };
