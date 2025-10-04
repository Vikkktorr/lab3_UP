const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Pool } = require('pg');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;


app.use(cors());
app.use(express.json());


const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});


pool.on('connect', () => {
    console.log('Подключение к PostgreSQL установлено');
});

pool.on('error', (err) => {
    console.error('Ошибка подключения к PostgreSQL:', err);
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ 
                error: 'Имя пользователя, email и пароль обязательны' 
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Некорректный формат email' });
        }

    
        const userResult = await pool.query(
            'SELECT * FROM Users WHERE username = $1',
            [username]
        );

        if (userResult.rows.length > 0) {
            const user = userResult.rows[0];
            
            if (password !== user.password_hash) {
                return res.status(401).json({ error: 'Неверный пароль' });
            }

            const { password_hash, ...userWithoutPassword } = user;
            res.json({
                message: 'Успешный вход',
                user: userWithoutPassword
            });

        } else {
            const defaultRoleId = 2; 

            const emailCheck = await pool.query(
                'SELECT * FROM Users WHERE email = $1',
                [email]
            );

            if (emailCheck.rows.length > 0) {
                return res.status(400).json({ error: 'Email уже используется' });
            }

            const newUserResult = await pool.query(
                `INSERT INTO Users (username, email, password_hash, role_id) 
                 VALUES ($1, $2, $3, $4) 
                 RETURNING id, username, email, role_id`,
                [username, email, password, defaultRoleId]
            );

            res.status(201).json({
                message: 'Пользователь создан и выполнен вход',
                user: newUserResult.rows[0]
            });
        }

    } catch (error) {
        console.error('Ошибка авторизации:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/products', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM Products ORDER BY id');
        console.log(`Товары успешно получены из БД. Найдено: ${result.rows.length} товаров`);
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка при получении товаров:', error);
        res.status(500).json({ error: error.message });
    }
});



app.get('/api/cart/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        
        const result = await pool.query(
            `SELECT c.*, p.name, p.price, p.link_on_picture, p.description 
             FROM Cart c 
             JOIN Products p ON c.product_id = p.id 
             WHERE c.user_id = $1 
             ORDER BY c.added_date DESC`,
            [userId]
        );
        console.log(`Корзина пользователя загружена. Товаров: ${result.rows.length}`);
        
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка при получении корзины:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/cart', async (req, res) => {
    try {
        const { user_id, product_id, quantity = 1 } = req.body;

        if (!user_id || !product_id) {
            return res.status(400).json({ 
                error: 'user_id и product_id обязательны' 
            });
        }

        const existingItem = await pool.query(
            'SELECT * FROM Cart WHERE user_id = $1 AND product_id = $2',
            [user_id, product_id]
        );

        if (existingItem.rows.length > 0) {
            const result = await pool.query(
                'UPDATE Cart SET quantity = quantity + $1 WHERE user_id = $2 AND product_id = $3 RETURNING *',
                [quantity, user_id, product_id]
            );
            res.json(result.rows[0]);
        } else {
            const result = await pool.query(
                'INSERT INTO Cart (user_id, product_id, quantity) VALUES ($1, $2, $3) RETURNING *',
                [user_id, product_id, quantity]
            );
            res.status(201).json(result.rows[0]);
        }
    } catch (error) {
        console.error('Ошибка при добавлении в корзину:', error);
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/cart/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body;

        if (quantity < 1) {
            return res.status(400).json({ error: 'Количество не может быть меньше 1' });
        }

        const result = await pool.query(
            'UPDATE Cart SET quantity = $1 WHERE id = $2 RETURNING *',
            [quantity, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Товар в корзине не найден' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка при обновлении корзины:', error);
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/cart/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'DELETE FROM Cart WHERE id = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Товар в корзине не найден' });
        }

        res.status(204).send();
    } catch (error) {
        console.error('Ошибка при удалении из корзины:', error);
        res.status(500).json({ error: error.message });
    }
});




app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
    console.log('http://localhost:3001/api/products');
});