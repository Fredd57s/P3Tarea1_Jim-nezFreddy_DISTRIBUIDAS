**TITULO: Sistema de Alquiler de Películas - Sakila**

**Estudiante:** Freddy Jiménez<br> 
**Institución:** Universidad de las Fuerzas Armadas (ESPE) - Sede<br> 
**Santo Domingo Proyecto:** Aplicación Distribuida para Gestión de Alquileres Base de Datos<br> 
**Seleccionada:** Sakila<br>

**DESCRIPCIÓN DE LA SOLUCIÓN** 

Aplicación web distribuida desarrollada para manejar el ciclo completo de alquiler y devolución de películas. Cuenta con un cliente web en React y un backend en Node.js/Express. El sistema implementa seguridad mediante Google OAuth, manejo de sesiones con JWT, control estricto de rutas por roles (Administrador y Cliente), transacciones SQL atómicas, manejo centralizado de errores y registro de eventos (logs) en formato UTC. Se aplican principios SOLID (Responsabilidad Única y Abierto/Cerrado) y el patrón de diseño Observer.

**STACK TECNOLÓGICO**

- Frontend: React, Vite, Axios, React Router-DOM, Google OAuth.
- Backend: Node.js, Express, MySQL2, Winston (Logs), JSON Web Tokens (JWT).
- Base de Datos: MySQL (XAMPP).

**REQUISITOS PREVIOS**

- Node.js v18 o superior.
- MySQL / XAMPP ejecutándose en el puerto 3306.
- Base de datos "sakila" importada localmente.
- Cuenta de Google Cloud Console para obtener credenciales de OAuth.

**ESTRUCTURA GENERAL DEL PROYECTO**

project/

|-- backend/

|   |-- src/

|   |   |-- authentication/

|   |   |-- configuration/

|   |   |-- controllers/

|   |   |-- database/

|   |   |-- errors/

|   |   |-- logs/

|   |   |-- repositories/

|   |   |-- routes/

|   |   |-- security/

|   |   |-- app.js

|   |   |-- server.js

|   |-- .env.example

|

|-- frontend/

|   |-- src/

|   |   |-- components/

|   |   |-- context/

|   |   |-- pages/

|   |   |-- styles/

|   |   |-- App.jsx

|   |   |-- main.jsx

|   |-- .env

|

|-- README.md

**CONFIGURACIÓN DE LA BASE DE DATOS**

1. Iniciar los servicios de Apache y MySQL mediante XAMPP.
1. Asegurar la existencia del esquema "sakila".
1. Ejecutar el script SQL para crear la tabla de autenticación:

CREATE TABLE users (

id INT AUTO\_INCREMENT PRIMARY KEY,

email VARCHAR(255) UNIQUE NOT NULL,

name VARCHAR(255) NOT NULL,

role ENUM('Admin', 'Client') DEFAULT 'Client',

google\_id VARCHAR(255) UNIQUE,

created\_at TIMESTAMP DEFAULT CURRENT\_TIMESTAMP

);

CONFIGURACIÓN DE GOOGLE OAUTH Y VARIABLES DE ENTORNO

Renombrar el archivo .env.example en el backend a .env y configurar las credenciales generadas en Google Cloud Console:

Backend (backend/.env):

PORT=3000

DB\_HOST=localhost

DB\_USER=root

DB\_PASSWORD=

DB\_NAME=sakila

DB\_PORT=3306

GOOGLE\_CLIENT\_ID=tu\_client\_id

GOOGLE\_CLIENT\_SECRET=tu\_client\_secret

JWT\_SECRET=tu\_clave\_secreta\_jwt

JWT\_EXPIRATION=1h

FRONTEND\_URL=http://localhost:5173

Frontend (frontend/.env):

VITE\_GOOGLE\_CLIENT\_ID=tu\_client\_id

VITE\_BACKEND\_URL=http://localhost:3000/api

**INSTRUCCIONES DE INSTALACIÓN Y EJECUCIÓN**

1. **Backend:** Navegar a la carpeta backend en la terminal. Ejecutar: npm install Ejecutar: node src/server.js
1. **Frontend:** En una nueva terminal, navegar a la carpeta frontend. Ejecutar: npm install Ejecutar: npm run dev

**DIRECCIONES DE EJECUCIÓN**

- **Cliente Web (Frontend):** http://localhost:5173
- **Servidor (Backend):** http://localhost:3000

ROLES IMPLEMENTADOS E INSTRUCCIONES DE PRUEBA

- **Client (Cliente):** Todo usuario nuevo que inicie sesión con Google recibe este rol de forma predeterminada. Puede visualizar el catálogo, consultar sus operaciones activas mediante un panel desplegable y procesar nuevos alquileres. No tiene acceso a devoluciones.
- **Admin (Administrador):** Para obtener este rol, se debe modificar manualmente en la base de datos ejecutando: UPDATE users SET role = 'Admin' WHERE email = 'tu\_correo'. Este rol bloquea la vista de alquileres y habilita exclusivamente el panel de registro de devoluciones por identificador.
