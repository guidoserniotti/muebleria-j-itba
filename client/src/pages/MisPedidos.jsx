import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { API_URL } from '../config';

function MisPedidos() {
  const [sesion] = useState(() => {
    try {
      return { token: localStorage.getItem('token'), error: '' };
    } catch {
      return {
        token: null,
        error: 'No se pudo acceder a la sesión. Iniciá sesión nuevamente.',
      };
    }
  });
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(!sesion.error);
  const [error, setError] = useState(sesion.error);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (sesion.error) {
      return undefined;
    }

    if (!sesion.token) {
      navigate('/login', { replace: true, state: { from: location } });
      return undefined;
    }

    const controller = new AbortController();

    async function cargarPedidos() {
      try {
        const response = await fetch(`${API_URL}/api/pedidos/mis-pedidos`, {
          headers: { Authorization: `Bearer ${sesion.token}` },
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'No se pudieron cargar tus pedidos.');
        }

        if (!Array.isArray(data)) {
          throw new Error('La respuesta de pedidos no es válida.');
        }

        setPedidos(data);
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          setError(
            fetchError instanceof TypeError
              ? 'No se pudo conectar con el servidor. Intentá nuevamente.'
              : fetchError.message,
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setCargando(false);
        }
      }
    }

    cargarPedidos();

    return () => controller.abort();
  }, [location, navigate, sesion]);

  if (cargando) {
    return <p role="status">Cargando tus pedidos...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  if (pedidos.length === 0) {
    return (
      <section>
        <h1>Mis pedidos</h1>
        <p>Todavía no tenés pedidos</p>
      </section>
    );
  }

  return (
    <section>
      <h1>Mis pedidos</h1>
      <ul>
        {pedidos.map((pedido) => (
          <li key={pedido._id}>
            <h2>
              Pedido del{' '}
              {new Date(pedido.createdAt).toLocaleDateString('es-AR')}
            </h2>
            <p>
              Fecha: {new Date(pedido.createdAt).toLocaleString('es-AR')}
            </p>
            <ul>
              {pedido.items.map((item, index) => (
                <li key={`${item.producto}-${index}`}>
                  {item.nombre} — {item.cantidad} × ${item.precio}
                </li>
              ))}
            </ul>
            <p>Total: ${pedido.total}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default MisPedidos;
