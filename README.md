# Mueblería Hermanos Jota

Proyecto fullstack desarrollado para el curso de ITBA. Hermanos Jota es una
mueblería online con catálogo de muebles para distintos ambientes del hogar:
permite consultar productos, ver su detalle, contactar al negocio y gestionar
un carrito de compras.
También incluye registro e inicio de sesión de usuarios, pedidos a nombre del
cliente y un panel de administración para crear, editar y eliminar productos.

## Equipo

- Abigail Chamorro
- Guido Serniotti
- Julieta Severiche
- Francisco Mereles
- Santiago Noguera

## Sitio en producción

| Pieza | Dónde vive | Link |
|---|---|---|
| Frontend | Vercel | https://muebleria-j-itba.vercel.app/ |
| Backend (API) | Render | https://muebleria-j-itba.onrender.com |
| Base de datos | MongoDB Atlas | (privada) |

Ejemplo de endpoint público: https://muebleria-j-itba.onrender.com/api/productos

> **Aviso:** el backend está en el plan gratis de Render. Si pasa 15 minutos
> sin pedidos, el servicio se duerme y **la primera carga puede tardar
> alrededor de un minuto**. No es un error: después responde normal.

## Tecnologías

- **Frontend:** React 19, JavaScript, Vite 8, React Router y CSS.
- **Backend:** Node.js, Express 5 y módulos ES.
- **Base de datos:** MongoDB Atlas con Mongoose.
- **Autenticación:** JWT (jsonwebtoken) y bcryptjs para las contraseñas.
- **Comunicación:** CORS y API REST en JSON.
- **Calidad y desarrollo:** ESLint y Nodemon.
- **Deploy:** Render (backend), Vercel (frontend) y Atlas (base de datos).

## Arquitectura

El proyecto tiene tres piezas desplegadas por separado y conectadas por
variables de entorno:

- **Frontend (Vercel):** React + Vite. Lee la URL de la API de `VITE_API_URL`.
  `client/vercel.json` reescribe las rutas a `index.html` para que React Router
  funcione al recargar.
- **Backend (Render):** Express. Expone la API REST, se conecta a la base con
  `MONGO_URI` y acepta pedidos del frontend según `CLIENT_URL` (CORS).
- **Base de datos (MongoDB Atlas):** guarda productos, usuarios y pedidos. El
  acceso depende de la configuración de Network Access y las credenciales de
  `MONGO_URI`.

**Flujo de autenticación:** el usuario se registra o inicia sesión, el backend
devuelve un JWT firmado con `JWT_SECRET`, el frontend lo guarda y lo envía en el
header `Authorization: Bearer <token>`. Las rutas protegidas verifican el token
y, para crear, editar o eliminar productos, también el rol `admin`. Las
contraseñas se guardan hasheadas.

## Funcionalidades

- Catálogo de productos organizado por categorías como Living, Comedor,
  Dormitorio y Oficina.
- Productos con nombre, precio, descripción, imagen y stock.
- Vista de detalle de producto con opción de añadir al carrito y confirmación
  visual de la acción.
- Carrito de compras con contador en la barra de navegación.
- Formulario de contacto con validación de nombre, email y mensaje.
- Crear, editar y eliminar productos desde el sitio.
- Middleware de logging de solicitudes con fecha, método y URL.
- Manejo de rutas inexistentes y errores internos en el backend.
- Registro e inicio de sesión. La sesión se mantiene al recargar y se puede
  cerrar con Logout.
- Dos roles: `cliente` y `admin`. Crear, editar y eliminar productos es solo
  para `admin`.
- Rutas protegidas: `/perfil`, `/mis-pedidos` y `/admin/*`.
- Finalizar compra con usuario logueado: el pedido se calcula en el backend con
  los precios de la base, queda asociado al usuario y vacía el carrito.

## Estructura

```text
.
├── backend/
│   ├── data/            # Datos iniciales
│   ├── docs/            # Documentación del backend
│   ├── middleware/      # Logger y manejo de errores
│   ├── models/          # Modelos de Mongoose
│   ├── routes/          # Endpoints de la API
│   ├── tests/           # Tests del backend
│   ├── db.js            # Conexión a MongoDB
│   ├── seed.js          # Carga inicial de productos
│   └── server.js        # Servidor Express
└── client/
    ├── public/img/products/   # Imágenes del catálogo
    ├── vercel.json            # Reescritura para las rutas de React Router
    └── src/
        ├── components/        # Navbar, footer, tarjetas, detalle, contacto
        ├── styles/            # Estilos globales
        ├── App.jsx            # Composición principal y rutas
        └── main.jsx           # Punto de entrada React
```

## Instalación y ejecución en local

Se necesitan Node.js y npm.

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

### Frontend

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

El frontend queda disponible normalmente en `http://localhost:5173` y el
backend en `http://localhost:3001`.

## Variables de entorno

Solo se listan los **nombres**. Los valores nunca se suben al repositorio.

### Backend (`backend/.env` en local, panel de Render en producción)

| Variable | Para qué sirve |
|---|---|
| `MONGO_URI` | Connection string de MongoDB Atlas (incluye el nombre de la base) |
| `CLIENT_URL` | URL del frontend permitida por CORS, sin barra final |
| `PORT` | Solo en local. En Render la define la plataforma |
| `JWT_SECRET` | Texto largo y aleatorio para firmar los tokens |

### Frontend (`client/.env` en local, panel de Vercel en producción)

| Variable | Para qué sirve |
|---|---|
| `VITE_API_URL` | URL del backend, **sin barra final** |

Las variables `VITE_` quedan escritas en el JavaScript del build, por eso
nunca se guardan secretos en ellas. Si cambia `VITE_API_URL` en Vercel hay que
hacer **Redeploy**.

## API

Base: `https://muebleria-j-itba.onrender.com`

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/productos` | Público | Lista los productos |
| `GET` | `/api/productos/:id` | Público | Obtiene un producto (`404` si no existe) |
| `POST` | `/api/productos` | Admin | Crea un producto (`201`) |
| `PUT` | `/api/productos/:id` | Admin | Actualiza un producto |
| `DELETE` | `/api/productos/:id` | Admin | Elimina un producto |
| `GET` | `/api/categorias` | Público | Lista las categorías |
| `GET` | `/api/categorias/:id` | Público | Obtiene una categoría |
| `POST` | `/api/auth/register` | Público | Registra un usuario con rol `cliente` |
| `POST` | `/api/auth/login` | Público | Inicia sesión y devuelve token y usuario |
| `GET` | `/api/usuarios/perfil` | Usuario | Devuelve el perfil autenticado |
| `POST` | `/api/pedidos` | Usuario | Crea un pedido con precios de la base |
| `GET` | `/api/pedidos/mis-pedidos` | Usuario | Lista los pedidos del usuario |

`POST /api/pedidos` recibe `{ "items": [{ "productoId": "...", "cantidad": 1 }] }`.
El usuario se obtiene del token; el servidor guarda el nombre y precio de cada
producto y calcula el total con los precios de la base. Las rutas protegidas
reciben `Authorization: Bearer <token>`. Las escrituras de productos requieren
rol `admin`.

Las rutas protegidas responden `401` sin un token válido y las rutas de
administración `403` para clientes. Las respuestas de usuario no incluyen el
hash de contraseña.

## Rutas del frontend

- `/`
- `/productos`
- `/productos/:id`
- `/contacto`
- `/carrito`
- `/login` y `/registro`
- `/perfil` y `/mis-pedidos` (requieren sesión)
- `/admin/crear-producto` y `/admin/editar-producto/:id` (requieren rol admin)

## Cómo probar el sitio publicado

Todas las pruebas se hacen desde el navegador. Si el backend estaba dormido,
la primera carga puede tardar un minuto.

### Catálogo, detalle y carrito

1. Abrir el [catálogo](https://muebleria-j-itba.vercel.app/productos) y
   verificar que se muestren los productos con su imagen.
2. Entrar al detalle de cualquier producto y verificar sus datos.
3. Añadir un producto al carrito y verificar que el contador aumente.

### Crear, editar y eliminar productos

Conviene usar un producto de prueba para no modificar productos reales.

1. **Crear:** desde [Crear producto](https://muebleria-j-itba.vercel.app/admin/crear-producto)
   completar nombre, descripción, precio, stock e imagen. El producto debe
   aparecer en el catálogo. Un nombre vacío o un precio o stock negativo debe
   mostrar un error.
2. **Editar:** en el detalle del producto, presionar **Editar**, modificar un
   campo y **Guardar cambios**.
3. **Eliminar:** en el detalle, presionar **Eliminar** y confirmar. El producto
   debe desaparecer del catálogo.

### Registro, sesión y permisos

1. Registrar un usuario desde `/registro`, cerrar sesión e iniciar sesión desde
   `/login`.
2. Recargar la página: la sesión debe seguir activa.
3. Entrar directo escribiendo la URL de `/login`: no debe dar 404.
4. Con un usuario **cliente**, abrir `/admin/crear-producto`: no debe dejar
   pasar, y los botones Editar y Eliminar no deben aparecer.
5. Con el usuario **admin**, probar crear, editar y eliminar un producto.
6. Con un cliente, agregar productos al carrito y presionar **Finalizar
   compra**: el pedido aparece en `/mis-pedidos` y el carrito se vacía. Otro
   cliente no ve ese pedido.

El usuario admin de prueba se entrega por separado en la entrega de Blackboard.
Las credenciales no se incluyen en este repositorio.

## Validación

```bash
cd backend
npm test

cd ../client
npm run lint
npm run build
```

## Deploy

El orden es **Atlas → Render → Vercel**: el front necesita la URL del backend
y el backend necesita poder entrar a la base.

**MongoDB Atlas.** Configurar Network Access para que el backend pueda
conectarse; guardar las credenciales únicamente en `MONGO_URI`.

**Render (backend).**
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
- Variables: `MONGO_URI`, `CLIENT_URL` (URL de Vercel, sin barra final) y
  `JWT_SECRET`. No se define `PORT`: Render la asigna sola.

**Vercel (frontend).**
- Root Directory: `client`
- Variable: `VITE_API_URL` con la URL de Render, sin barra final.
- `client/vercel.json` reescribe todas las rutas a `index.html`.

No se versionan los archivos `.env`; los valores sensibles se configuran en
cada entorno de ejecución.