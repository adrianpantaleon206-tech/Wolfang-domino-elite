# 🁣 WOLFANG — Aplicación Web de Dominó

  <strong>La emoción clásica de la mesa de dominó, impulsada por Node.js y PostgreSQL.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-Backend%20API-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/PostgreSQL-Base%20de%20Datos-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Frontend-Web%20App-0F172A?style=for-the-badge" alt="Frontend">
  <img src="https://img.shields.io/badge/Proyecto-EDTecnica-B91C1C?style=for-the-badge" alt="EDTecnica">
</p>

---

## 🎯 ¿Qué es Wolfang?

**Wolfang** es una aplicación web Full-Stack de **dominó** que combina una interfaz gráfica dinámica (**Frontend**) con una API REST / servidor en **Node.js** y persistencia relacional en **PostgreSQL** (**Backend**). Permite gestionar partidas, validar jugadas según las reglas del dominó, registrar jugadores y mantener el historial de puntuaciones.

### ✨ Características Principales
* 🁣 **Tablero interactivo:** Visualización en pantalla de las fichas en mano, extremos abiertos de la mesa y turnos activos.
* ⚖️ **Motor de validación en Node.js:** Verificación de fichas válidas, control de pases, cierre/tranca y cálculo automático de puntos.
* 🗄️ **Persistencia con PostgreSQL:** Almacenamiento estructurado de usuarios, partidas, rondas y estadísticas.
* 📱 **Interfaz responsiva:** Adaptada para jugar cómodamente desde computadora o dispositivos móviles.

---

## 🌐 Enlaces del Proyecto

* **Aplicación en vivo (Frontend):** `https://tu-enlace-frontend.vercel.app`
* **API / Servidor (Backend):** `https://tu-enlace-backend.onrender.com`
* **Repositorio en GitHub:** `https://github.com/tu-usuario/wolfang-domino`

---

## 🛠️ Stack Tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend** | `HTML5 / CSS3 / JavaScript (o React / Vue)` |
| **Backend** | `Node.js` + `Express` |
| **Base de Datos** | `PostgreSQL` (`pg` / `Prisma` / `Sequelize`) |
| **Control de Versiones** | `Git & GitHub` |

---

## 📁 Estructura del Proyecto

```text
wolfang/
├── frontend/              # Interfaz de usuario, tablero y lógica visual
├── backend/               # Servidor Node.js, rutas, controladores y conexión a PostgreSQL
│   ├── src/
│   ├── .env.example       # Plantilla de variables de entorno
│   └── package.json
└── README.md              # Documentación principal

PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=tu_contraseña
DB_NAME=wolfang_db
# O si usas URL única de conexión:
DATABASE_URL=postgresql://usuario:password@localhost:5432/wolfang_db
JWT_SECRET=tu_clave_secreta
