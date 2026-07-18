const express = require("express");
const router = express.Router();
const ecoCtrl = require("../controllers/ecommerce");
const {
  validerProduit,
  validerCommande,
} = require("../middlewares/validators/ecommerce");

router.post("/categories", ecoCtrl.createCategory);
router.get("/categories", ecoCtrl.listCategories);

router.get("/products", ecoCtrl.listProducts);
router.get("/products/:id", ecoCtrl.getProductById);
router.post("/products", validerProduit, ecoCtrl.createProduct);
router.put("/products/:id", ecoCtrl.updateProduct);
router.delete("/products/:id", ecoCtrl.removeProduct);

router.post("/orders", validerCommande, ecoCtrl.createOrder);
router.get("/orders/:id", ecoCtrl.getOrderDetails);

module.exports = router;
