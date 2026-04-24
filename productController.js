// Contrôleur pour les opérations CRUD sur les produits
const db = require('./db');

const { tracerProduitSurBlockchain } = require('./blockchain');

// Créer un produit
const createProduct = async (req, res) => {
  const { name, description, price, stock_quantity } = req.body;
  if (!name || !price || stock_quantity === undefined) {
    return res.status(400).json({ error: 'Name, price, and stock_quantity are required.' });
  }
  
  try {
    // 1. Insertion classique dans PostgreSQL (Web2)
    const result = await db.query(
      'INSERT INTO Product (name, description, price, stock_quantity) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, description, price, stock_quantity]
    );
    
    const newProduct = result.rows[0];
    let blockchainTxHash = null;

    // 2. Enregistrement sur la Blockchain 
    try {
      // On crée une chaîne de caractères avec les données sensibles du produit
      const dataToHash = `${newProduct.name}-${newProduct.price}-${newProduct.description}`;
      
      // On envoie l'ID Postgres et le hash des données sur le réseau Sepolia
      blockchainTxHash = await tracerProduitSurBlockchain(newProduct.id, dataToHash);
    } catch (bcError) {
      // Si la blockchain échoue, on ne plante pas l'API. 
      // Le produit est bien dans Postgres, mais on signale que la traçabilité a échoué.
      console.warn("Le produit a été créé en base, mais l'enregistrement Blockchain a échoué.");
    }

    // 3. Réponse au Front-End
    // On ajoute le hash de transaction blockchain à la réponse pour le prouver à l'utilisateur
    res.status(201).json({
      ...newProduct,
      blockchain_proof: blockchainTxHash ? `https://sepolia.etherscan.io/tx/${blockchainTxHash}` : 'Non tracée'
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Lire tous les produits
const getAllProducts = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM Product ORDER BY id ASC');
    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Lire un produit par ID
const getProductById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query('SELECT * FROM Product WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Mettre à jour un produit
const updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, description, price, stock_quantity } = req.body;
   if (!name || !price || stock_quantity === undefined) {
    return res.status(400).json({ error: 'Name, price, and stock_quantity are required.' });
  }
  try {
    const result = await db.query(
      'UPDATE Product SET name = $1, description = $2, price = $3, stock_quantity = $4 WHERE id = $5 RETURNING *',
      [name, description, price, stock_quantity, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Supprimer un produit
const deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query('DELETE FROM Product WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.status(200).json({ message: 'Product deleted successfully.'});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
