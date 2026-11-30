import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Usuario from "../models/Usuario.js";

function crearToken(usuario) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET no está configurado");
  }

  return jwt.sign(
    { id: usuario._id.toString(), rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );
}

function serializarUsuario(usuario, legacy) {
  if (legacy) {
    return {
      _id: usuario._id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
    };
  }

  return {
    id: usuario._id.toString(),
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol,
  };
}

export function crearAuthHandlers({ legacy = false } = {}) {
  async function register(req, res) {
    const { nombre, email, password } = req.body ?? {};

    if (
      typeof nombre !== "string" ||
      !nombre.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        error: "Nombre, email y contraseña son obligatorios",
      });
    }

    if (!legacy && !process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET no está configurado");
    }

    const usuario = await Usuario.create({
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      password: await bcrypt.hash(password, 10),
    });

    if (legacy) {
      return res.status(201).json(serializarUsuario(usuario, true));
    }

    return res.status(201).json({
      token: crearToken(usuario),
      usuario: serializarUsuario(usuario, false),
    });
  }

  async function login(req, res) {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({ error: "Email y contraseña son obligatorios" });
    }

    const usuario = await Usuario.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!usuario || !(await bcrypt.compare(password, usuario.password))) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const token = crearToken(usuario);
    const datosUsuario = serializarUsuario(usuario, legacy);

    return res.status(200).json({ token, usuario: datosUsuario });
  }

  return { register, login };
}
