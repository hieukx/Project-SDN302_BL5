import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { addCartItem, deleteCartItem, getCart, updateCartItem } from '../api/cartApi';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
const emptyCart = { items: [], loading: true, error: '' };

export function CartProvider({ children }) {
  const { user, token } = useAuth();
  const canUseCart = Boolean(token && user?.role === 'user');
  const [cart, setCart] = useState(emptyCart);
  const [attempt, setAttempt] = useState(0);
  const [savingToken, setSavingToken] = useState(null);
  const pending = useRef(null);

  useEffect(() => {
    if (!canUseCart) {
      setCart(emptyCart);
      return;
    }

    const controller = new AbortController();
    setCart({ ...emptyCart, token });
    getCart(controller.signal).then(
      (items) => {
        if (!controller.signal.aborted) setCart({ token, items, loading: false, error: '' });
      },
      (error) => {
        if (!controller.signal.aborted) {
          setCart({
            token,
            items: [],
            loading: false,
            error: error.response?.data?.message || 'Không thể tải giỏ hàng.',
          });
        }
      }
    );
    return () => controller.abort();
  }, [canUseCart, token, attempt]);

  const currentCart = canUseCart && cart.token === token ? cart : emptyCart;
  const loading = canUseCart && currentCart.loading;
  const saving = canUseCart && savingToken === token;

  async function changeCart(request) {
    if (!canUseCart || loading || pending.current === token) {
      throw new Error('Vui lòng chờ giỏ hàng tải xong rồi thử lại.');
    }

    pending.current = token;
    setSavingToken(token);
    try {
      const items = await request();
      setCart((current) =>
        current.token === token ? { token, items, loading: false, error: '' } : current
      );
    } finally {
      if (pending.current === token) {
        pending.current = null;
        setSavingToken(null);
      }
    }
  }

  const { items, error } = currentCart;
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + (item.product?.price ?? 0) * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalPrice,
        loading,
        saving,
        error,
        canUseCart,
        reloadCart: () => setAttempt((previous) => previous + 1),
        addToCart: (productId, quantity, size, color) =>
          changeCart(() => addCartItem(productId, quantity, size, color)),
        updateQuantity: (itemId, quantity) =>
          changeCart(() => updateCartItem(itemId, quantity)),
        removeFromCart: (itemId) => changeCart(() => deleteCartItem(itemId)),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}
