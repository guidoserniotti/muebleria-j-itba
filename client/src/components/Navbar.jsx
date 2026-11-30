import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../img/logo.svg';

function Navbar({ cartCount }) {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header>
      <div className="logo">
        <Link to="/">
          <img src={logo} alt="Hermanos Jota" />
          <span>Hermanos Jota</span>
        </Link>
      </div>
      <nav>
        <ul>
          <li><NavLink to="/" end>Inicio</NavLink></li>
          <li><NavLink to="/productos">Catálogo</NavLink></li>
          <li><NavLink to="/contacto">Contacto</NavLink></li>

          {usuario ? (
            <>
              <li><NavLink to="/mis-pedidos">Mis pedidos</NavLink></li>
              {usuario.rol === 'admin' && (
                <li><NavLink to="/admin/crear-producto">Crear producto</NavLink></li>
              )}
              <li><NavLink to="/perfil">{usuario.nombre}</NavLink></li>
              <li>
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    background: 'transparent',
                    border: '1px solid currentColor',
                    color: 'inherit',
                    padding: '4px 10px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                >
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li><NavLink to="/login">Login</NavLink></li>
              <li><NavLink to="/registro">Registro</NavLink></li>
            </>
          )}
        </ul>
      </nav>
      <div className="cart-container">
        <Link to="/carrito" id="cart-icon" aria-label="Ver carrito">
          🛒
        </Link>
        <span id="cart-count">{cartCount}</span>
      </div>
    </header>
  );
}

export default Navbar;