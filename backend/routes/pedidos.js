import express from "express";
import mongoose from "mongoose";
import Pedido from "../models/Pedido.js";
import Product from "../models/Product.js";
import { verificarToken } from "../middleware/auth.js";

const router = express.Router();

router.post("/", verificarToken, async (req, res) => {
  const { items } = req.body ?? {};

  if (!Array.isArray(items) || items.length === 0) {
    return res
      .status(400)
      .json({ error: "El pedido debe incluir al menos un producto" });
  }

  const itemsPedido = [];

  for (const item of items) {
    if (
      typeof item?.productoId !== "string" ||
      !mongoose.isValidObjectId(item.productoId) ||
      typeof item.cantidad !== "number" ||
      !Number.isFinite(item.cantidad) ||
      item.cantidad <= 0
    ) {
      return res.status(400).json({
        error: "Cada item debe tener un productoId válido y una cantidad mayor a cero",
      });
    }

    const producto = await Product.findById(item.productoId);

    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    itemsPedido.push({
      producto: producto._id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad: item.cantidad,
    });
  }

  const total = itemsPedido.reduce(
    (acumulado, item) => acumulado + item.precio * item.cantidad,
    0,
  );
  const pedido = await Pedido.create({
    usuario: req.usuario.id,
    items: itemsPedido,
    total,
  });

  res.status(201).json(pedido);
});

router.get("/mis-pedidos", verificarToken, async (req, res) => {
  const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({
    createdAt: -1,
  });

  res.status(200).json(pedidos);
});

export default router;
