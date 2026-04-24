// Routes pour l'API des produits
const express = require('express');
const router = express.Router();
const productController = require('./productController');

// Middleware pour parser le JSON
router.use(express.json());

// Définition des routes CRUD
router.post('/products', productController.createProduct);
router.get('/products', productController.getAllProducts);
router.get('/products/:id', productController.getProductById);
router.put('/products/:id', productController.updateProduct);
router.delete('/products/:id', productController.deleteProduct);

module.exports = router;
