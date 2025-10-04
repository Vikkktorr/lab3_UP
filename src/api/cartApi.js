const API_URL = 'http://localhost:3001/api/cart';

export async function getCartItems(userId) {
    const response = await fetch(`${API_URL}/user/${userId}`);
    if (!response.ok) {
        throw new Error('Ошибка при получении корзины');
    }
    return await response.json();
}

export async function addToCart(cartItemData) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(cartItemData),
    });
    if (!response.ok) {
        throw new Error('Ошибка при добавлении в корзину');
    }
    return await response.json();
}

export async function updateCartItem(id, quantity) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ quantity }),
    });
    if (!response.ok) {
        throw new Error('Ошибка при обновлении корзины');
    }
    return await response.json();
}

export async function removeFromCart(id) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
    });
    
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при удалении из корзины' }));
        throw new Error(errorData.error || 'Ошибка при удалении из корзины');
    }
    
    try {
        return await response.json();
    } catch {
        return null;
    }
}

export async function clearUserCart(userId) {
    const response = await fetch(`${API_URL}/user/${userId}/clear`, {
        method: 'DELETE',
    });
    
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при очистке корзины' }));
        throw new Error(errorData.error || 'Ошибка при очистке корзины');
    }
    
    try {
        return await response.json();
    } catch {
        return null;
    }
}