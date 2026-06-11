const express = require('express');
const cors = require('cors');

// Importar rutas
const authRoutes = require('./routes/auth.routes');
const equiposRoutes = require('./routes/equipos.routes');
const solicitudesRoutes = require('./routes/solicitudes.routes');

// Importar middleware de errores
const errorMiddleware = require('./middlewares/errorMiddleware');

const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json());

// Ruta de bienvenida (raíz)
app.get('/', (req, res) => {
  res.send('<h1>🚀 API del TP Final funcionando correctamente</h1><p>Las rutas disponibles están en /api/...</p>');
});

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/equipos', equiposRoutes);
app.use('/api/solicitudes', solicitudesRoutes);

// Middleware de manejo de errores (SIEMPRE después de las rutas)
app.use(errorMiddleware);

module.exports = app;
