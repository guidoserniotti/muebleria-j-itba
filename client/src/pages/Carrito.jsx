import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { API_URL } from '../config';
import { useCart } from '../context/CartContext';

function leerSesion() {
  try {
    const token = localStorage.getItem('token');
    const usuario = JSON.parse(localStorage.getItem('usuario'));

    if (token && usuario) return { token, usuario };
  } catch {
    return { token: null, usuario: null };
  }

  return { token: null, usuario: null };
}

function Carrito() {
  const { carrito, vaciarCarrito } = useCart();
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const total = carrito.reduce(
    (acumulado, producto) =>
      acumulado + producto.precio * (producto.cantidad ?? 1),
    0,
  );

  const finalizarCompra = async () => {
    const { token, usuario } = leerSesion();

    if (!token || !usuario) {
      navigate('/login', { state: { from: location } });
      return;
    }

    setError('');
    setMensaje('');
    setEnviando(true);

    try {
      const response = await fetch(`${API_URL}/api/pedidos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: carrito.map((producto) => ({
            productoId: producto._id,
            cantidad: producto.cantidad ?? 1,
          })),
        }),
      });
      const data = await response.json();

      if (response.status !== 201) {
        throw new Error(data.error || 'No se pudo finalizar la compra');
      }

      vaciarCarrito();
      setMensaje('¡Compra finalizada! Tu pedido se guardó correctamente.');
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo finalizar la compra',
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="cart-page">
      <h1>Tu carrito</h1>

      {carrito.length === 0 ? (
        <p>Tu carrito está vacío.</p>
      ) : (
        <>
          <ul>
            {carrito.map((producto) => {
              const cantidad = producto.cantidad ?? 1;

              return (
                <li key={producto._id}>
                  {producto.nombre} — {cantidad} × ${producto.precio} = $
                  {producto.precio * cantidad}
                </li>
              );
            })}
          </ul>
          <p>Total estimado: ${total}</p>
          <button
            type="button"
            onClick={finalizarCompra}
            disabled={enviando}
          >
            {enviando ? 'Procesando...' : 'Finalizar compra'}
          </button>
        </>
      )}

      {error && <p role="alert">{error}</p>}
      {mensaje && <p role="status">{mensaje}</p>}
    </section>
  );
}

export default Carrito;
