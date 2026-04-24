// Point d'entrée de l'application
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const productRoutes = require('./productRoutes');

const app = express();

// Middleware
app.use(cors()); // Accepte toutes les origines pour le développement
app.use(express.json()); // Pour parser les body des requêtes en JSON

// Routes
app.use('/api', productRoutes);

// Route de base
app.get('/', (req, res) => {
  res.send('Welcome to WebMarket+ API');
});

// Démarrage du serveur
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});
