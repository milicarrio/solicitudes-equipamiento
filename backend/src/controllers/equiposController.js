const service = require('../services/equiposService');

exports.getAll = async (req, res, next) => {
  try {
    const equipos = await service.getAll(req.query);
    res.json(equipos);
  } catch (error) {
    next(error);
  }
};