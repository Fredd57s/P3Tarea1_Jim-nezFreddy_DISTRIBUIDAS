import React, { useContext, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [errorMsg, setErrorMsg] = useState('');

    const handleSuccess = async (credentialResponse) => {
        try {
            const res = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/auth/google`, {
                credential: credentialResponse.credential
            });
            login(res.data.token);
            navigate('/dashboard');
        } catch (error) {
            setErrorMsg('Ocurrió un error al intentar iniciar sesión.');
        }
    };

    return (
        <div className="login-container">
            <div className="login-content">
                <h1 className="title-serif login-title">Bienvenido</h1>
                <p className="login-subtitle">Inicia sesión para acceder al catálogo</p>
                
                <div className="google-btn-wrapper">
                    <GoogleLogin 
                        onSuccess={handleSuccess} 
                        onError={() => setErrorMsg('Fallo en la comunicación con Google.')} 
                        theme="filled_black"
                    />
                </div>

                {errorMsg && <p className="error-text">{errorMsg}</p>}
            </div>
        </div>
    );
};

export default LoginPage;