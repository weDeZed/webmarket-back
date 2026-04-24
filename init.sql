-- Script pour la création de la table Product

CREATE TABLE Product (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL NOT NULL,
    stock_quantity INTEGER NOT NULL DEFAULT 0
);
