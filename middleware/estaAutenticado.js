export const estaAutenticado = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ mensaje: "Necesitas iniciar sesión" });
};
