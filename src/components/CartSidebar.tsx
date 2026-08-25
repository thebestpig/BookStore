import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CartSidebar.css';
import { useCart, validateCart } from '../store/cartStore';
import { useAuth } from '../store/authStore';
import { createOrder } from '../api/orders';
import { clearCart } from '../store/cartStore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const CartSidebar: React.FC<Props> = ({ isOpen, onClose }) => {
  const { cart, totalPrice, removeFromCart, updateQuantity } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [unavailableWarning, setUnavailableWarning] = useState<string[]>([]);
  const [validating, setValidating] = useState(false);

  // Validate cart every time sidebar opens
  useEffect(() => {
    if (!isOpen) return;
    setValidating(true);
    validateCart()
      .then(titles => setUnavailableWarning(titles))
      .finally(() => setValidating(false));
  }, [isOpen]);

  const hasUnavailable = cart.some(i => i.isAvailable === false);

  const handleCheckout = async () => {
    if (!user) { navigate('/login'); onClose(); return; }
    if (hasUnavailable) return;
    try {
      const availableItems = cart.filter(i => i.isAvailable !== false);
      await createOrder(availableItems);
      clearCart();
      setUnavailableWarning([]);
      onClose();
      navigate('/profile');
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <>
      {isOpen && <div className="overlay" onClick={onClose} />}
      <div className={`cart-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h2>Корзина</h2>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        <div className="cart-body">
          {cart.length === 0 ? (
            <p className="cart-empty">Корзина пуста</p>
          ) : (
            <>
              {unavailableWarning.length > 0 && (
                <div className="cart-warning">
                  <span className="cart-warning-icon">⚠️</span>
                  <div>
                    <p>Некоторые товары стали недоступны:</p>
                    <ul>
                      {unavailableWarning.map(t => <li key={t}>{t}</li>)}
                    </ul>
                    <p>Удалите их из корзины, чтобы оформить заказ.</p>
                  </div>
                </div>
              )}

              {validating && <p className="cart-validating">Проверка наличия...</p>}

              <div className="cart-items">
                {cart.map(item => (
                  <div key={item.id} className={`cart-item ${item.isAvailable === false ? 'cart-item-unavailable' : ''}`}>
                    {item.coverUrl && (
                      <img src={item.coverUrl} alt={item.title} className="cart-item-cover" />
                    )}
                    <div className="cart-item-info">
                      <p className="cart-item-title">{item.title}</p>
                      <p className="cart-item-author">{item.author}</p>
                      {item.isAvailable === false
                        ? <p className="cart-item-unavailable-label">Нет в наличии</p>
                        : <p className="cart-item-price">{item.price} ₽</p>
                      }
                    </div>
                    <div className="cart-item-actions">
                      {item.isAvailable !== false && (
                        <div className="qty-control">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                          <span>{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                        </div>
                      )}
                      <button className="remove-btn" onClick={() => removeFromCart(item.id)}>✕</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-footer">
                <div className="cart-total">
                  <span>Итого</span>
                  <span>{totalPrice} ₽</span>
                </div>
                <button
                  className="btn-primary btn-full"
                  onClick={handleCheckout}
                  disabled={hasUnavailable || validating}
                >
                  {hasUnavailable ? 'Удалите недоступные товары' : 'Оформить заказ'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default CartSidebar;
