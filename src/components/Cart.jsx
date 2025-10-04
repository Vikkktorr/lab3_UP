import { useEffect, useState } from 'react';
import { getCartItems, updateCartItem, removeFromCart } from '../api/cartApi';
import { getUserFromStorage } from '../api/authApi';
import './Cart.css';

export default function Cart() {
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadCart = async () => {
        try {
            setLoading(true);
            const user = getUserFromStorage();
            if (!user) {
                throw new Error('Пользователь не авторизован');
            }
            
            const data = await getCartItems(user.id);
            setCartItems(data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Ошибка при загрузке корзины:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCart();
    }, []);

    const handleIncreaseQuantity = async (cartItemId, currentQuantity) => {
        try {
            await updateCartItem(cartItemId, currentQuantity + 1);
            await loadCart();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDecreaseQuantity = async (cartItemId, currentQuantity) => {
        if (currentQuantity <= 1) return;
        
        try {
            await updateCartItem(cartItemId, currentQuantity - 1);
            await loadCart();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleRemoveItem = async (cartItemId) => {
        try {
            await removeFromCart(cartItemId);
            await loadCart();
        } catch (err) {
            setError(err.message);
        }
    };

    const getTotalPrice = () => {
        return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2);
    };

    if (loading) {
        return (
            <div className="cart-container">
                <div className="loading">Загрузка корзины...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="cart-container">
                <div className="error">Ошибка: {error}</div>
                <button onClick={loadCart} className="retry-button">Попробовать снова</button>
            </div>
        );
    }

    return (
        <div className="cart-container">
            <h2>Корзина</h2>
            {cartItems.length === 0 ? (
                <p className="empty-cart">Корзина пуста</p>
            ) : (
                <>
                    <div className="cart-items">
                        {cartItems.map((item) => (
                            <div key={item.id} className="cart-item">
                                <div className="cart-item-image">
                                    <img 
                                        src={item.link_on_picture} 
                                        alt={item.name}
                                        onError={(e) => {
                                            e.target.src = 'https://via.placeholder.com/80x80?text=No+Image';
                                        }}
                                    />
                                </div>
                                
                                <div className="cart-item-info">
                                    <h3>{item.name}</h3>
                                    <p className="cart-item-description">{item.description}</p>
                                    <div className="cart-item-price">{item.price} руб.</div>
                                </div>
                                
                                <div className="cart-item-controls">
                                    <button 
                                        className="quantity-btn"
                                        onClick={() => handleDecreaseQuantity(item.id, item.quantity)}
                                        disabled={item.quantity <= 1} 
                                    >
                                        -
                                    </button>
                                    
                                    <span className="cart-item-quantity">{item.quantity} шт.</span>
                                    
                                    <button 
                                        className="quantity-btn"
                                        onClick={() => handleIncreaseQuantity(item.id, item.quantity)}
                                    >
                                        +
                                    </button>
                                </div>
                                
                                <div className="cart-item-actions">
                                    <span className="cart-item-total">
                                        {(item.price * item.quantity).toFixed(2)} руб.
                                    </span>
                                    <button 
                                        className="remove-btn"
                                        onClick={() => handleRemoveItem(item.id)}
                                    >
                                        Удалить
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    <div className="cart-total">
                        <h3>Итого: {getTotalPrice()} руб.</h3>
                        <button className="checkout-button">Оформить заказ</button>
                    </div>
                </>
            )}
        </div>
    );
}