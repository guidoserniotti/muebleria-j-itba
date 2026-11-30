const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

try {
  process.loadEnvFile();
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;
const EMAIL = `guido-auth-${Date.now()}@example.test`;
const PASSWORD = "local-contract-test-password";

async function pedir(metodo, ruta, body) {
  const respuesta = await fetch(`${BASE}${ruta}`, {
    method: metodo,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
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

function leerPayload(token) {
  const [, payload] = token.split(".");
  return JSON.parse(Buffer.from(payload, "base64url").toString());
}

test("auth API uses the agreed paths and response contract", async () => {
  assert.ok(process.env.MONGO_URI, "MONGO_URI es necesaria para limpiar el usuario de prueba.");
  assert.ok(
    ["localhost", "127.0.0.1"].includes(new URL(BASE).hostname),
    "Estas pruebas solo se deben ejecutar contra el backend local.",
  );

  const registro = await pedir("POST", "/api/auth/register", {
    nombre: "Guido Auth Test",
    email: EMAIL,
    password: PASSWORD,
  });

  assert.equal(registro.status, 201);
  assert.ok(registro.datos.token);
  assert.deepEqual(Object.keys(registro.datos.usuario).sort(), [
    "email",
    "id",
    "nombre",
    "rol",
  ]);
  assert.equal(registro.datos.usuario.email, EMAIL);
  assert.equal(registro.datos.usuario.rol, "cliente");
  assert.equal(registro.datos.usuario.password, undefined);
  assert.deepEqual(Object.keys(registro.datos).sort(), ["token", "usuario"]);

  const registroPayload = leerPayload(registro.datos.token);
  assert.equal(registroPayload.id, registro.datos.usuario.id);
  assert.equal(registroPayload.rol, "cliente");
  assert.ok(registroPayload.exp);
  assert.equal(registroPayload.password, undefined);

  const login = await pedir("POST", "/api/auth/login", {
    email: EMAIL,
    password: PASSWORD,
  });

  assert.equal(login.status, 200);
  assert.ok(login.datos.token);
  assert.deepEqual(Object.keys(login.datos.usuario).sort(), [
    "email",
    "id",
    "nombre",
    "rol",
  ]);
  assert.equal(login.datos.usuario.id, registro.datos.usuario.id);
  assert.equal(login.datos.usuario.password, undefined);

  const loginPayload = leerPayload(login.datos.token);
  assert.equal(loginPayload.id, registro.datos.usuario.id);
  assert.equal(loginPayload.rol, "cliente");
  assert.ok(loginPayload.exp);

  const emailDuplicado = await pedir("POST", "/api/auth/register", {
    nombre: "Otro usuario",
    email: EMAIL,
    password: PASSWORD,
  });
  assert.equal(emailDuplicado.status, 409);
  assert.ok(emailDuplicado.datos.error);

  const registroInvalido = await pedir("POST", "/api/auth/register", {
    nombre: "Sin email",
    password: PASSWORD,
  });
  assert.equal(registroInvalido.status, 400);
  assert.ok(registroInvalido.datos.error);

  const credencialesInvalidas = await pedir("POST", "/api/auth/login", {
    email: EMAIL,
    password: "incorrecta",
  });
  const emailInexistente = await pedir("POST", "/api/auth/login", {
    email: `desconocido-${Date.now()}@example.test`,
    password: PASSWORD,
  });
  assert.equal(credencialesInvalidas.status, 401);
  assert.equal(emailInexistente.status, 401);
  assert.ok(credencialesInvalidas.datos.error);
  assert.equal(
    emailInexistente.datos.error,
    credencialesInvalidas.datos.error,
  );
});

after(async () => {
  if (!process.env.MONGO_URI) return;

  await mongoose.connect(process.env.MONGO_URI);
  try {
    await mongoose.connection.collection("usuarios").deleteOne({ email: EMAIL });
  } finally {
    await mongoose.disconnect();
  }
});
