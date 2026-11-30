import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Perfil() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  if (!usuario) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <main className="perfil-page" style={{ maxWidth: '600px', margin: '2rem auto', padding: '1.5rem' }}>
      <h1>Mi Perfil</h1>

      <section style={{ marginTop: '1.5rem', padding: '1.25rem', border: '1px solid #ddd', borderRadius: '8px' }}>
        <p><strong>Nombre:</strong> {usuario.nombre}</p>
        <p><strong>Email:</strong> {usuario.email}</p>
        <p>
          <strong>Rol:</strong>{' '}
          <span>{usuario.rol === 'admin' ? 'Administrador' : 'Cliente'}</span>
        </p>
      </section>

      <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <Link to="/mis-pedidos">Ver mis pedidos</Link>

        {usuario.rol === 'admin' && (
          <Link to="/admin/crear-producto">Crear nuevo producto</Link>
        )}

        <button
          type="button"
          onClick={handleLogout}
          style={{
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            padding: '8px 14px',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Cerrar sesión
        </button>
      </div>
    </main>
  );
}