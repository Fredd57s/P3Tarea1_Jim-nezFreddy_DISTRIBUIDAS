const pool = require('../database/connection');

const getAllMovies = async () => {
    const [rows] = await pool.query('SELECT film_id, title, description, release_year FROM film LIMIT 50');
    return rows;
};

const getAvailableInventory = async (filmId, connection) => {
    const query = `
        SELECT inventory_id 
        FROM inventory 
        WHERE film_id = ? 
        AND inventory_id NOT IN (
            SELECT inventory_id FROM rental WHERE return_date IS NULL
        ) 
        LIMIT 1 FOR UPDATE
    `;
    const [rows] = await connection.query(query, [filmId]);
    return rows[0];
};

const createRental = async (inventoryId, customerId, staffId, connection) => {
    const query = `
        INSERT INTO rental (rental_date, inventory_id, customer_id, staff_id) 
        VALUES (NOW(), ?, ?, ?)
    `;
    const [result] = await connection.query(query, [inventoryId, customerId, staffId]);
    return result;
};

const returnRental = async (rentalId) => {
    const query = `
        UPDATE rental 
        SET return_date = NOW() 
        WHERE rental_id = ? AND return_date IS NULL
    `;
    const [result] = await pool.query(query, [rentalId]);
    return result;
};

const getActiveRentals = async (customerId) => {
    const query = `
        SELECT r.rental_id, f.title, r.rental_date
        FROM rental r
        JOIN inventory i ON r.inventory_id = i.inventory_id
        JOIN film f ON i.film_id = f.film_id
        WHERE r.return_date IS NULL AND r.customer_id = ?
        ORDER BY r.rental_date DESC
        LIMIT 10
    `;
    const [rows] = await pool.query(query, [customerId]);
    return rows;
};

module.exports = { getAllMovies, getAvailableInventory, createRental, returnRental, getActiveRentals };