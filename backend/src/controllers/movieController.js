const pool = require('../database/connection');
const movieRepo = require('../repositories/movieRepository');
const logger = require('../logs/logger');

const listMovies = async (req, res, next) => {
    try {
        const movies = await movieRepo.getAllMovies();
        res.json(movies);
    } catch (error) {
        next(error);
    }
};

const rentMovie = async (req, res, next) => {
    const { filmId } = req.body;
    const customerId = req.user.id;
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
        const inventory = await movieRepo.getAvailableInventory(filmId, connection);
        
        if (!inventory) {
            throw { status: 409, error: 'PELICULA_NO_DISPONIBLE', message: 'No hay ejemplares disponibles para esta película en este momento.' };
        }

        const rental = await movieRepo.createRental(inventory.inventory_id, customerId, 1, connection);
        await connection.commit();

        logger.info('RENTAL_CREATED', { user: customerId, rentalId: rental.insertId, filmId: filmId });
        
        res.status(201).json({
            message: 'Alquiler procesado exitosamente.',
            rentalId: rental.insertId,
            inventoryId: inventory.inventory_id
        });
    } catch (error) {
        await connection.rollback();
        next(error);
    } finally {
        connection.release();
    }
};

const returnMovie = async (req, res, next) => {
    const { rentalId } = req.body;
    try {
        const result = await movieRepo.returnRental(rentalId);
        
        if (result.affectedRows === 0) {
            throw { status: 409, error: 'DEVOLUCION_DUPLICADA_O_INVALIDA', message: 'El alquiler no existe o la película ya fue devuelta previamente.' };
        }

        logger.info('RENTAL_RETURNED', { rentalId: rentalId });

        res.json({ message: 'Devolución registrada correctamente en el inventario.' });
    } catch (error) {
        next(error);
    }
};

const getMyRentals = async (req, res, next) => {
    const customerId = req.user.id; 
    try {
        const rentals = await movieRepo.getActiveRentals(customerId);
        res.json(rentals);
    } catch (error) {
        next(error);
    }
};

module.exports = { listMovies, rentMovie, returnMovie, getMyRentals };