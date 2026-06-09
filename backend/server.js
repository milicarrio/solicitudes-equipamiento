const app = require('./src/app');
const { PORT } = require('./src/config/config');

app.listen(PORT, () => {
  console.log(`Backend corriendo en http://localhost:${PORT}`);
});
