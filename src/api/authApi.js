const API_URL = 'http://localhost:3001/api/auth';

export async function loginUser(credentials) {
    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Ошибка авторизации');
        }

        return await response.json();
    } catch (error) {
        console.error('Ошибка авторизации:', error);
        throw error;
    }
}

export const saveUserToStorage = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
};

export const getUserFromStorage = () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
};

export const removeUserFromStorage = () => {
    localStorage.removeItem('user');
};