const crypto = require('crypto');
const mongoose = require('mongoose');

const API = (process.env.API_URL || `http://localhost:${process.env.PORT || 3001}`)
  .replace(/\/+$/, '');
const REGISTER_PATH = process.env.REGISTER_PATH || '/api/auth/register';
const COLECCION = process.env.USERS_COLLECTION || 'usuarios';
const apiHost = new URL(API).hostname;
const apiLocal = ['localhost', '127.0.0.1'].includes(apiHost);

const clave = () => crypto.randomBytes(9).toString('base64url');

const usuarios = [
  { nombre: 'Admin Prueba', email: 'admin.prueba@ejemplo.com', rol: 'admin' },
  { nombre: 'Cliente Uno',  email: 'cliente1@ejemplo.com',     rol: 'cliente' },
  { nombre: 'Cliente Dos',  email: 'cliente2@ejemplo.com',     rol: 'cliente' },
].map(u => ({ ...u, password: clave() }));

async function main() {
  if (process.env.CONFIRM_WRITES !== 'true') {
    throw new Error('Definí CONFIRM_WRITES=true para confirmar la creación de usuarios de prueba.');
  }
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI es necesaria para promover el usuario admin de prueba.');
  }
  const mongoHost = new URL(process.env.MONGO_URI).hostname;
  const mongoLocal = ['localhost', '127.0.0.1'].includes(mongoHost);
  if ((!apiLocal || !mongoLocal) && process.env.ALLOW_PRODUCTION_WRITES !== 'true') {
    throw new Error(
      'API_URL o MONGO_URI es remoto. Definí ALLOW_PRODUCTION_WRITES=true solo si confirmás que querés escribir en ese entorno.',
    );
  }

  console.log('Registrando en:', API + REGISTER_PATH);
  console.log('(si Render estaba dormido, puede tardar hasta un minuto)\n');

  await mongoose.connect(process.env.MONGO_URI);
  try {
    console.log('Base conectada:', mongoose.connection.name);

    for (const u of usuarios) {
      const res = await fetch(API + REGISTER_PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: u.nombre, email: u.email, password: u.password }),
      });
      u.status = res.status;
    }

    const admin = usuarios.find(u => u.rol === 'admin');
    if (admin.status === 201 || admin.status === 409) {
      const r = await mongoose.connection
        .collection(COLECCION)
        .updateOne({ email: admin.email }, { $set: { rol: 'admin' } });
      admin.promovido = r.matchedCount === 1;
    }
  } finally {
    await mongoose.disconnect();
  }

  console.log('\n=== RESULTADO (anotá las contraseñas ahora, no se vuelven a mostrar) ===');
  for (const u of usuarios) {
    if (u.status === 201) {
      console.log(`${u.rol.padEnd(8)} ${u.email}  contraseña: ${u.password}`);
    } else if (u.status === 409) {
      console.log(`${u.rol.padEnd(8)} ${u.email}  YA EXISTÍA (su contraseña no cambió)`);
    } else {
      console.log(`${u.rol.padEnd(8)} ${u.email}  ERROR, status ${u.status}`);
    }
  }
  console.log(admin.promovido
    ? '\nAdmin: rol cambiado a "admin" en Atlas.'
    : '\nAdmin: NO se pudo cambiar el rol (revisá USERS_COLLECTION o el email).');
}

main().catch(e => { console.error('Falló:', e.message); process.exit(1); });