// Pruebas del contrato de Categorías. Se corren con el servidor prendido:
//   npm run dev   (en una terminal)
//   npm test      (en otra)
import { after, test } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

try {
  process.loadEnvFile();
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const API = process.env.API_URL || "http://localhost:3000/api";
const ID_QUE_NO_EXISTE = "6712f0a1c3e9a1b2c3d4e5f6";
const JWT_SECRET = process.env.JWT_SECRET;
const CATEGORIA_PRUEBA = `Prueba ${Date.now()}`;
const PRODUCTO_PRUEBA = `Banco ${Date.now()}`;
let productoCreadoId;
assert.ok(
  ["localhost", "127.0.0.1"].includes(new URL(API).hostname),
  "Las pruebas de contrato solo se deben ejecutar contra el backend local.",
);
const TOKEN_ADMIN = JWT_SECRET
  ? jwt.sign({ id: "contrato-admin", rol: "admin" }, JWT_SECRET)
  : null;

async function pedir(metodo, ruta, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const respuesta = await fetch(API + ruta, {
    method: metodo,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const datos = await respuesta.json();
  return { status: respuesta.status, datos };
}

test("GET /categorias → 200 con una lista de categorías", async () => {
  const { status, datos } = await pedir("GET", "/categorias");
  assert.equal(status, 200);
  assert.ok(
    Array.isArray(datos) && datos.length > 0,
    "tiene que haber categorías (¿corriste el seed?)",
  );
  assert.ok(
    datos[0]._id && datos[0].nombre,
    "cada categoría tiene _id y nombre",
  );
});

test("POST /categorias → 201; repetida → 409; sin nombre → 400", async () => {
  const nombre = CATEGORIA_PRUEBA;
  const creada = await pedir("POST", "/categorias", { nombre });
  assert.equal(creada.status, 201);
  assert.equal(creada.datos.nombre, nombre);

  const repetida = await pedir("POST", "/categorias", { nombre });
  assert.equal(repetida.status, 409);
  assert.ok(repetida.datos.error, "responde { error }");

  const vacia = await pedir("POST", "/categorias", {});
  assert.equal(vacia.status, 400);
  assert.ok(vacia.datos.error, "responde { error }");
});

test("GET /productos → cada producto trae su categoría con nombre (populate)", async () => {
  const { status, datos } = await pedir("GET", "/productos");
  assert.equal(status, 200);
  const conCategoria = datos.filter((p) => p.categoria);
  assert.ok(conCategoria.length > 0, "al menos un producto tiene categoría");
  for (const p of conCategoria) {
    assert.equal(
      typeof p.categoria,
      "object",
      `la categoría de "${p.nombre}" es un id suelto: falta populate`,
    );
    assert.ok(
      p.categoria.nombre,
      `la categoría de "${p.nombre}" no trae nombre`,
    );
  }
});

test("GET /productos?categoria=<id> → solo productos de esa categoría", async () => {
  const { datos: categorias } = await pedir("GET", "/categorias");
  assert.ok(Array.isArray(categorias), "GET /categorias no devuelve una lista");
  const { datos: todos } = await pedir("GET", "/productos");
  const usada = categorias.find((c) =>
    todos.some((p) => p.categoria?._id === c._id),
  );
  assert.ok(usada, "hay una categoría con productos");

  const { status, datos } = await pedir(
    "GET",
    `/productos?categoria=${usada._id}`,
  );
  assert.equal(status, 200);
  assert.ok(
    datos.length > 0 && datos.length < todos.length,
    "filtra: trae algunos, no todos",
  );
  for (const p of datos) assert.equal(p.categoria._id, usada._id);
});

test("GET /productos/:id → el detalle también trae la categoría con nombre", async () => {
  const { datos: todos } = await pedir("GET", "/productos");
  const uno = todos.find((p) => p.categoria);
  assert.ok(uno, "ningún producto tiene categoría (¿corriste el seed nuevo?)");
  const { status, datos } = await pedir("GET", `/productos/${uno._id}`);
  assert.equal(status, 200);
  assert.ok(datos.categoria?.nombre, "falta populate en el detalle");
});

test("POST /productos con una categoría que no existe → 400", async () => {
  assert.ok(TOKEN_ADMIN, "JWT_SECRET debe estar configurado para probar escrituras admin.");
  const { status, datos } = await pedir("POST", "/productos", {
    nombre: "Mesa fantasma",
    precio: 1000,
    categoria: ID_QUE_NO_EXISTE,
  }, TOKEN_ADMIN);
  assert.equal(status, 400);
  assert.ok(datos.error, "responde { error }");
});

test('POST /productos con categoria "abc" → 400 (no 500)', async () => {
  assert.ok(TOKEN_ADMIN, "JWT_SECRET debe estar configurado para probar escrituras admin.");
  const { status } = await pedir("POST", "/productos", {
    nombre: "Mesa rara",
    precio: 1000,
    categoria: "abc",
  }, TOKEN_ADMIN);
  assert.equal(status, 400);
});

test("POST /productos con una categoría válida → 201 y guarda la referencia", async () => {
  assert.ok(TOKEN_ADMIN, "JWT_SECRET debe estar configurado para probar escrituras admin.");
  const { datos: categorias } = await pedir("GET", "/categorias");
  assert.ok(
    Array.isArray(categorias) && categorias.length,
    "GET /categorias no devuelve categorías",
  );
  const { status, datos } = await pedir("POST", "/productos", {
    nombre: PRODUCTO_PRUEBA,
    precio: 50000,
    categoria: categorias[0]._id,
  }, TOKEN_ADMIN);
  assert.equal(status, 201);
  productoCreadoId = datos._id;
  assert.equal(
    String(datos.categoria?._id ?? datos.categoria),
    categorias[0]._id,
  );
  await pedir("DELETE", `/productos/${datos._id}`, undefined, TOKEN_ADMIN);
});

after(async () => {
  if (!process.env.MONGO_URI) return;

  await mongoose.connect(process.env.MONGO_URI);
  try {
    if (productoCreadoId && mongoose.isValidObjectId(productoCreadoId)) {
      await mongoose.connection.collection("products").deleteOne({
        _id: new mongoose.Types.ObjectId(productoCreadoId),
      });
    }
    await mongoose.connection
      .collection("products")
      .deleteOne({ nombre: PRODUCTO_PRUEBA });
    await mongoose.connection
      .collection("categorias")
      .deleteOne({ nombre: CATEGORIA_PRUEBA });
  } finally {
    await mongoose.disconnect();
  }
});
