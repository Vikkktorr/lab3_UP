import { useEffect, useState } from 'react';
import { getProducts } from '../api/productsApi';
import { addToCart } from '../api/cartApi';
import { getUserFromStorage } from '../api/authApi';
import './ProductsList.css';

export default function ProductsList() {
    const [products, setProducts] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [addingToCart, setAddingToCart] = useState(null);
    const [addedProduct, setAddedProduct] = useState(null);

    const loadProducts = async () => {
        try {
            setLoading(true);
            const data = await getProducts();
            setProducts(data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Ошибка при загрузке товаров:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const handleAddToCart = async (productId) => {
        try {
            setAddingToCart(productId);
            const user = getUserFromStorage();
            if (!user) {
                throw new Error('Пользователь не авторизован');
            }

            await addToCart({
                user_id: user.id,
                product_id: productId,
                quantity: 1
            });

            setAddedProduct(productId);
            setTimeout(() => setAddedProduct(null), 2000); 
            
        } catch (err) {
            alert('Ошибка при добавлении в корзину: ' + err.message);
        } finally {
            setAddingToCart(null);
        }
    };

    const handleRefresh = () => {
        loadProducts();
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <div className="loading-text">Загрузка товаров...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container">
                <div className="error-text">Ошибка: {error}</div>
                <button 
                    onClick={handleRefresh}
                    className="retry-button"
                >
                    Попробовать снова
                </button>
            </div>
        );
    }

    return (
        <div className="products-section">
            <div className="products-header">
                <h2>Свежие фрукты</h2>
            </div>
            
            <div className="products-grid">
                {products.map(product => (
                    <div key={product.id} className="product-card">
                        <img 
                            src={product.link_on_picture} 
                            alt={product.name}
                            className="product-image"
                            onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/280x200?text=No+Image';
                            }}
                        />
                        
                        <div className="product-info">
                            <h3 className="product-name">{product.name}</h3>
                            <p className="product-description">{product.description}</p>
                            <div className="product-price">{product.price} ₽</div>
                            
                            {addedProduct === product.id && (
                                <div className="added-message">Добавлено в корзину</div>
                            )}
                            
                            <button 
                                className="add-to-cart-btn"
                                onClick={() => handleAddToCart(product.id)}
                                disabled={addingToCart === product.id}
                            >
                                {addingToCart === product.id ? 'Добавляем...' : 'Добавить в корзину'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}