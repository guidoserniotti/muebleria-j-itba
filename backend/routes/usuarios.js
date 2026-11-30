import express from "express";
import Usuario from "../models/Usuario.js";
import { verificarToken } from "../middleware/auth.js";
import { crearAuthHandlers } from "../controllers/auth.js";

const router = express.Router();
const { register, login } = crearAuthHandlers({ legacy: true });

router.post("/registro", register);
router.post("/login", login);

router.get("/perfil", verificarToken, async (req, res) => {
  const usuario = await Usuario.findById(req.usuario.id);

  if (!usuario) {
    return res.status(404).json({ error: "Usuario no encontrado" });
  }

  res.status(200).json({
    _id: usuario._id,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol,
  });
});

export default router;
