const { body, validationResult } = require("express-validator");

const validerPost = [
  body("titre")
    .notEmpty()
    .withMessage("Le titre est obligatoire")
    .isLength({ min: 5 })
    .withMessage("Le titre doit contenir au moins 5 caractères"),
  body("contenu")
    .notEmpty()
    .withMessage("Le contenu est obligatoire")
    .isLength({ min: 10 })
    .withMessage("Le contenu doit contenir au moins 10 caractères"),
  body("user_id")
    .notEmpty()
    .withMessage("L'user_id est obligatoire")
    .isInt({ min: 1 })
    .withMessage("L'user_id doit être un entier positif"),
  body("publie")
    .optional()
    .isBoolean()
    .withMessage("Le champ publie doit être un booléen"),

  // Intercepteur pour renvoyer les erreurs s'il y en a
  (req, res, next) => {
    const erreurs = validationResult(req);
    if (!erreurs.isEmpty()) {
      return res.status(400).json({ erreurs: erreurs.array() });
    }
    next();
  },
];

module.exports = { validerPost };
