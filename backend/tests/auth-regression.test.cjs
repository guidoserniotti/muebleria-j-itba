const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

try {
  process.loadEnvFile();
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;
const EMAIL = `guido-regression-${Date.now()}@example.test`;
const PASSWORD = "local-regression-test-password";
const PRODUCT_NAME = `Producto de prueba Guido ${Date.now()}`;
let productId;

async function pedir(metodo, ruta, { body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const respuesta = await fetch(`${BASE}${ruta}`, {
    method: metodo,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const texto = await respuesta.text();
  let datos;

  try {
    datos = JSON.parse(texto);
  } catch {
    assert.fail(`La respuesta de ${ruta} no es JSON: ${texto.slice(0, 200)}`);
  }

  return { status: respuesta.status, datos };
}

test("auth and product permissions work together for client and admin", async () => {
  assert.ok(process.env.MONGO_URI, "MONGO_URI es necesaria para limpiar los datos de prueba.");
  assert.ok(
    ["localhost", "127.0.0.1"].includes(new URL(BASE).hostname),
    "Estas pruebas solo se deben ejecutar contra el backend local.",
  );

  const registro = await pedir("POST", "/api/auth/register", {
    body: { nombre: "Guido Regression Test", email: EMAIL, password: PASSWORD },
  });
  assert.equal(registro.status, 201);
  assert.equal(registro.datos.usuario.rol, "cliente");
  assert.ok(registro.datos.token);

  const perfil = await pedir("GET", "/api/usuarios/perfil", {
    token: registro.datos.token,
  });
  assert.equal(perfil.status, 200);
  assert.equal(perfil.datos.email, EMAIL);
  assert.equal(perfil.datos.password, undefined);

  const producto = {
    nombre: PRODUCT_NAME,
    descripcion: "Fixture de prueba funcional; se elimina al terminar.",
    precio: 1000,
    stock: 1,
  };
  const anonimo = await pedir("POST", "/api/productos", { body: producto });
  assert.equal(anonimo.status, 401);

  const cliente = await pedir("POST", "/api/productos", {
    body: producto,
    token: registro.datos.token,
  });
  assert.equal(cliente.status, 403);

  await mongoose.connect(process.env.MONGO_URI);
  try {
    await mongoose.connection
      .collection("usuarios")
      .updateOne({ email: EMAIL }, { $set: { rol: "admin" } });
  } finally {
    await mongoose.disconnect();
  }

  const loginAdmin = await pedir("POST", "/api/auth/login", {
    body: { email: EMAIL, password: PASSWORD },
  });
  assert.equal(loginAdmin.status, 200);
  assert.equal(loginAdmin.datos.usuario.rol, "admin");

  const creado = await pedir("POST", "/api/productos", {
    body: producto,
    token: loginAdmin.datos.token,
  });
  assert.equal(creado.status, 201);
  productId = creado.datos._id;

  const actualizado = await pedir("PUT", `/api/productos/${productId}`, {
    body: { precio: 1200 },
    token: loginAdmin.datos.token,
  });
  assert.equal(actualizado.status, 200);
  assert.equal(actualizado.datos.precio, 1200);

  const eliminado = await pedir("DELETE", `/api/productos/${productId}`, {
    token: loginAdmin.datos.token,
  });
  assert.equal(eliminado.status, 200);
});

after(async () => {
  if (!process.env.MONGO_URI) return;

  await mongoose.connect(process.env.MONGO_URI);
  try {
    if (productId && mongoose.isValidObjectId(productId)) {
      await mongoose.connection.collection("products").deleteOne({
        _id: new mongoose.Types.ObjectId(productId),
      });
    }
    await mongoose.connection
      .collection("products")
      .deleteMany({ nombre: PRODUCT_NAME });
    await mongoose.connection
      .collection("usuarios")
      .deleteOne({ email: EMAIL });
  } finally {
    await mongoose.disconnect();
  }
});
