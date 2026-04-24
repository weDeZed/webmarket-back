const { ethers } = require('ethers');

// Ces variables devront provenir de vos variables d'environnement (.env ou AWS SSM)
const ALCHEMY_URL = process.env.ALCHEMY_URL; // ex: "https://eth-sepolia.g.alchemy.com/v2/VOTRE_CLE"
const PRIVATE_KEY = process.env.PRIVATE_KEY; // Clé privée de votre wallet MetaMask
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS; // Adresse de votre contrat déployé

// L'interface de votre Smart Contract (ABI)
const contractABI = [
  "function enregistrerProduit(string memory _idProduit, string memory _hashDonnees) public"
];

const tracerProduitSurBlockchain = async (idProduit, donneesDuProduit) => {
  try {
    const provider = new ethers.JsonRpcProvider(ALCHEMY_URL);
    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, wallet);

    // Création d'une empreinte cryptographique (hash) des données
    const hash = ethers.id(donneesDuProduit); 

    console.log(`[Blockchain] Envoi de la preuve pour le produit ${idProduit}...`);
    
    // Appel au smart contract
    const tx = await contract.enregistrerProduit(idProduit.toString(), hash);
    
    // On attend la validation du bloc
    await tx.wait(); 
    console.log(`[Blockchain] Succès ! Transaction : ${tx.hash}`);
    
    return tx.hash; // On retourne le hash de la transaction
  } catch (error) {
    console.error("[Blockchain] Erreur lors de l'enregistrement :", error.message);
    throw error;
  }
};

module.exports = {
  tracerProduitSurBlockchain
};