import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function DeleteProductButton({ productId }) {
  const navigate = useNavigate();
  const { token } = useAuth();

  const handleDelete = async () => {
    const confirmar = window.confirm(
      '¿Estás seguro de que querés eliminar este producto? Esta acción no se puede deshacer.',
    );
    if (!confirmar) return;

    try {
      const response = await fetch(`${API_URL}/api/productos/${productId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        alert('Producto eliminado correctamente.');
        navigate('/productos');
      } else {
        const cuerpo = await response.json().catch(() => ({}));
        alert(cuerpo.error || 'Hubo un problema al intentar eliminar el producto.');
      }
    } catch (error) {
      console.error('Error de conexión:', error);
      alert('Error de conexión con el servidor.');
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      style={{
        backgroundColor: 'red',
        color: 'white',
        padding: '8px 12px',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
      }}
    >
      Eliminar
    </button>
  );
}