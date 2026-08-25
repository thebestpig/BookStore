import React, { useState } from 'react';
import { useCart } from './CartStore';
import type { CartItem } from './CartStore';

const Cart: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { cart, totalItems, totalPrice, removeFromCart, updateQuantity, clearCart } = useCart();
  const [animate, setAnimate] = useState(false);

  const toggleCart = () => {
    setIsOpen(!isOpen);
  };

  const handleRemove = (id: number) => {
    removeFromCart(id);
  };

  const handleQuantityChange = (id: number, quantity: number) => {
    updateQuantity(id, quantity);
  };

  return (
    <>
      <div className="cart-icon" onClick={toggleCart}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
        {totalItems > 0 && (
          <span className={`cart-count ${animate ? 'pulse' : ''}`}>
            {totalItems}
          </span>
        )}
      </div>

      <div className={`cart-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h2>Корзина</h2>
          <button className="cart-close" onClick={toggleCart}>×</button>
        </div>
        
        <div className="cart-body">
          {cart.length === 0 ? (
            <p className="cart-empty">Корзина пуста</p>
          ) : (
            <>
              <div className="cart-items">
                {cart.map((item: CartItem) => (
                  <div key={item.id} className="cart-item">
                    <div className="cart-item-info">
                      <h3>{item.title}</h3>
                      <p>{item.author}</p>
                      <p className="cart-item-price">{item.price} ₽</p>
                    </div>
                    <div className="cart-item-actions">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)}
                      />
                      <button onClick={() => handleRemove(item.id)}>Удалить</button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="cart-footer">
                <div className="cart-total">
                  <span>Итого:</span>
                  <span>{totalPrice} ₽</span>
                </div>
                <button className="cart-clear" onClick={clearCart}>
                  Очистить корзину
                </button>
                <button className="cart-checkout">
                  Оформить заказ
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default Cart;