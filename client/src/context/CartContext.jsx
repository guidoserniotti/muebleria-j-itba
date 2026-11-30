import { createContext, useContext, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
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

  const vaciarCarrito = () => setCarrito([]);
  const cartCount = carrito.reduce(
    (cantidad, producto) => cantidad + (producto.cantidad ?? 1),
    0,
  );

  return (
    <CartContext.Provider
      value={{ carrito, agregarAlCarrito, vaciarCarrito, cartCount }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart debe usarse dentro de CartProvider');
  }

  return context;
}
