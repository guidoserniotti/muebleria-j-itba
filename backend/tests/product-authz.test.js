import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import express from "express";
import jwt from "jsonwebtoken";
import productosRouter from "../routes/productos.js";

const JWT_SECRET = "product-authz-test-secret";
process.env.JWT_SECRET = JWT_SECRET;

const app = express();
app.use(express.json());
app.use("/api/productos", productosRouter);

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve, reject) => {
    server = app.listen(0, "127.0.0.1", resolve);
    server.once("error", reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (!server) return;
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

const operaciones = [
  ["POST", "/api/productos", { nombre: "Test", precio: 1000, categoria: "bad" }],
  ["PUT", "/api/productos/no-es-id", {}],
  ["DELETE", "/api/productos/no-es-id"],
];

const tokenCliente = jwt.sign({ id: "cliente-test", rol: "cliente" }, JWT_SECRET);
const tokenAdmin = jwt.sign({ id: "admin-test", rol: "admin" }, JWT_SECRET);

async function pedir([method, path, body], token) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  return fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

test("POST, PUT y DELETE de productos requieren token", async () => {
  for (const operacion of operaciones) {
    const response = await pedir(operacion);
    assert.equal(response.status, 401, `${operacion[0]} ${operacion[1]}`);
    assert.ok((await response.json()).error);
  }
});

test("POST, PUT y DELETE rechazan a clientes con 403", async () => {
  for (const operacion of operaciones) {
    const response = await pedir(operacion, tokenCliente);
    assert.equal(response.status, 403, `${operacion[0]} ${operacion[1]}`);
    assert.ok((await response.json()).error);
  }
});

test("un admin pasa los guards antes de la validación del recurso", async () => {
  for (const operacion of operaciones) {
    const response = await pedir(operacion, tokenAdmin);
    assert.equal(response.status, 400, `${operacion[0]} ${operacion[1]}`);
  }
});

test("token inválido responde 401", async () => {
  const response = await pedir(operaciones[0], "no-es-un-jwt");
  assert.equal(response.status, 401);
});
