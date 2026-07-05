import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const [movies, setMovies] = useState([]);
    const [activeRentals, setActiveRentals] = useState([]); 
    const [showRentals, setShowRentals] = useState(false);
    const [message, setMessage] = useState('');
    const [rentalIdInput, setRentalIdInput] = useState('');
    const { token, user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const moviesRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/movies`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setMovies(moviesRes.data);

                if (user?.role === 'Client') {
                    const rentalsRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/movies/rentals`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setActiveRentals(rentalsRes.data);
                }
            } catch (error) {
                console.error('Error al obtener datos', error);
            }
        };
        fetchData();
    }, [token, user]);

    const refreshRentals = async () => {
        try {
            const rentalsRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/movies/rentals`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setActiveRentals(rentalsRes.data);
            setShowRentals(true);
        } catch (error) {
            console.error('Error al actualizar alquileres', error);
        }
    };

    const handleRent = async (filmId) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/movies/rent`,
                { filmId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setMessage(`Éxito: ${response.data.message} (ID: ${response.data.rentalId})`);
            refreshRentals(); 
        } catch (error) {
            setMessage(`Error: ${error.response?.data?.message || 'No se pudo procesar.'}`);
        }
    };

    const handleReturn = async () => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/movies/return`,
                { rentalId: rentalIdInput },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setMessage(`Éxito: ${response.data.message}`);
            setRentalIdInput('');
        } catch (error) {
            setMessage(`Error: ${error.response?.data?.message || 'Fallo la devolución.'}`);
        }
    };

    const handleLogout = async () => {
        try {
            await axios.post(`${import.meta.env.VITE_BACKEND_URL}/auth/logout`, {}, { headers: { Authorization: `Bearer ${token}` } });
        } catch (error) {} 
        finally {
            logout();
            navigate('/login');
        }
    };

    return (
        <div className="dashboard-container">
            {/* Navbar */}
            <div className="navbar">
                <div className="logo-container">
                    <div className="logo-icon">▶</div>
                    <h2 className="title-serif logo-text">CineRenta</h2>
                </div>
                <div className="user-section">
                    <span className="user-info">
                        {user?.name} | <span className="text-gold">{user?.role}</span>
                    </span>
                    <button onClick={handleLogout} className="btn-logout">[→ Salir</button>
                </div>
            </div>
            
            {/* Mensajes del sistema */}
            {message && (
                <div className={`alert ${message.startsWith('Éxito') ? 'alert-success' : 'alert-error'}`}>
                    {message}
                </div>
            )}

            {/* SECCIÓN ADMIN */}
            {user?.role === 'Admin' && (
                <div className="panel admin-panel">
                    <h3 className="title-serif panel-title">Panel de Administración - Devoluciones</h3>
                    <input 
                        type="number" 
                        placeholder="Ingrese ID del Alquiler" 
                        value={rentalIdInput}
                        onChange={(e) => setRentalIdInput(e.target.value)}
                        className="input-admin"
                    />
                    <button onClick={handleReturn} className="btn-process">Procesar Devolución</button>
                </div>
            )}

            {/* SECCIÓN CLIENTE - ACORDEÓN */}
            {user?.role === 'Client' && (
                <div className="panel client-panel">
                    <div className="accordion-header" onClick={() => setShowRentals(!showRentals)}>
                        <h3 className="title-serif accordion-title">Tus Alquileres Activos</h3>
                        <span className="text-gold">{showRentals ? '▲ Ocultar' : '▼ Mostrar'}</span>
                    </div>

                    {showRentals && (
                        <div className="rentals-list-container">
                            {activeRentals.length === 0 ? (
                                <p style={{ color: 'var(--text-muted)', margin: 0 }}>No tienes películas alquiladas actualmente.</p>
                            ) : (
                                <ul className="rentals-list">
                                    {activeRentals.map(rental => (
                                        <li key={rental.rental_id} className="rental-item">
                                            <span className="rental-id">#{rental.rental_id}</span> 
                                            {rental.title} 
                                            <span className="rental-date">
                                                {new Date(rental.rental_date).toLocaleDateString()}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* CABECERA CATÁLOGO */}
            <div className="catalog-header">
                <p className="catalog-subtitle">Catálogo 2026</p>
                <h1 className="title-serif catalog-title">Películas disponibles</h1>
            </div>

            {/* GRILLA DE PELÍCULAS */}
            <div className="movies-grid">
                {movies.map(movie => (
                    <div key={movie.film_id} className="movie-card">
                        <div>
                            <span className="badge">AÑO {movie.release_year}</span>
                            <h3 className="title-serif movie-title">{movie.title}</h3>
                            <p className="movie-desc">{movie.description}</p>
                        </div>
                        
                        {user?.role === 'Client' && (
                            <button onClick={() => handleRent(movie.film_id)} className="btn-rent">
                                Alquilar
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;