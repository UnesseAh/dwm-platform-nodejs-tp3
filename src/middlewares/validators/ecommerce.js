const { body, validationResult } = require("express-validator");

const verifierValidation = (req, res, next) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty())
    return res.status(400).json({ erreurs: erreurs.array() });
  next();
};

const validerProduit = [
  body("nom").notEmpty().withMessage("Le nom du produit est requis"),
  body("prix")
    .isFloat({ min: 0.01 })
    .withMessage("Le prix doit être supérieur à 0"),
  body("stock")
    .isInt({ min: 0 })
    .withMessage("Le stock ne peut pas être négatif"),
  body("categoryId").isInt().withMessage("L'ID de catégorie doit être fourni"),
  verifierValidation,
];

const validerCommande = [
  body("userId").isInt().withMessage("L'user_id de l'acheteur est obligatoire"),
  body("items")
    .isArray({ min: 1 })
    .withMessage("La commande doit contenir au moins un article"),
  body("items.*.productId")
    .isInt()
    .withMessage("L'ID de produit est requis pour chaque item"),
  body("items.*.quantite")
    .isInt({ min: 1 })
    .withMessage("La quantité doit être au moins de 1"),
  verifierValidation,
];

module.exports = { validerProduit, validerCommande };
