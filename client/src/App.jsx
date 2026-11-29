import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import Inicio from './pages/Inicio';
import Catalogo from './pages/Catalogo';
import ProductoDetalle from './pages/ProductoDetalle';
import Contacto from './pages/Contacto';
import CrearProducto from './pages/CrearProducto';
import EditProduct from './components/EditProduct';
import Carrito from './pages/Carrito';
import MisPedidos from './pages/MisPedidos';
import Perfil from './pages/Perfil';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import Registro from './pages/Registro';

function App() {
  const [carrito, setCarrito] = useState([]);

  const agregarAlCarrito = (producto) => {
    setCarrito((carritoActual) => {
      const productoExistente = carritoActual.find(
        (item) => item._id === producto._id,
      );

      if (!productoExistente) {
        return [...carritoActual, { ...producto, cantidad: 1 }];
      }

      return carritoActual.map((item) =>
        item._id === producto._id
          ? { ...item, cantidad: (item.cantidad ?? 1) + 1 }
          : item,
      );
    });
  };

  const cartCount = carrito.reduce(
    (cantidad, producto) => cantidad + (producto.cantidad ?? 1),
    0,
  );

  return (
    <div className="App">
      <Navbar cartCount={cartCount} />
      <main>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/productos" element={<Catalogo />} />
          <Route
            path="/carrito"
            element={
              <Carrito
                carrito={carrito}
                onVaciarCarrito={() => setCarrito([])}
              />
            }
          />
          <Route
            path="/mis-pedidos"
            element={
              <ProtectedRoute>
                <MisPedidos />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perfil"
            element={
              <ProtectedRoute>
                <Perfil />
              </ProtectedRoute>
            }
          />
          <Route
            path="/productos/:id"
            element={<ProductoDetalle onAgregarAlCarrito={agregarAlCarrito} />}
          />
          <Route path="/contacto" element={<Contacto />} />
          <Route
            path="/admin/crear-producto"
            element={
              <AdminRoute>
                <CrearProducto />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/editar-producto/:id"
            element={
              <AdminRoute>
                <EditProduct />
              </AdminRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;