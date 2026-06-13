const app = require('./src/app');
const { PORT } = require('./src/config/config');
const { sequelize } = require('./src/models');

sequelize.authenticate()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend corriendo en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('No se pudo conectar a la base de datos:', err);
    process.exit(1);
  });
