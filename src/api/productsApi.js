const API_URL = 'http://localhost:3001/api/products';

export async function getProducts() {
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error('Ошибка при получении товаров');
    }
    return await response.json();
}

