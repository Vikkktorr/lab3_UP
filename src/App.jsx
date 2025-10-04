import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom'
import Login from './components/Login'
import ProductsList from './components/ProductsList'
import Cart from './components/Cart'
import { getUserFromStorage } from './api/authApi'
import './App.css'

function App() {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const savedUser = getUserFromStorage()
        if (savedUser) {
            setUser(savedUser)
        }
        setLoading(false)
    }, [])

    const handleLoginSuccess = (userData) => {
        setUser(userData)
    }

    const handleLogout = () => {
        localStorage.removeItem('user')
        setUser(null)
    }

    if (loading) {
        return (
            <div className="app-loading">
                <div className="loading-spinner"></div>
                <div>Загрузка...</div>
            </div>
        )
    }

    if (!user) {
        return <Login onLoginSuccess={handleLoginSuccess} />
    }

    return (
        <Router>
            <div className="app">
                <nav className="navbar">
                    <div className="nav-brand">
                        <h1>Магазин фруктов</h1>
                    </div>
                    <div className="nav-links">
                        <NavLink 
                            to="/products"
                            className={({ isActive }) => isActive ? 'nav-btn active' : 'nav-btn'}
                        >
                            Товары
                        </NavLink>
                        <NavLink 
                            to="/cart"
                            className={({ isActive }) => isActive ? 'nav-btn active' : 'nav-btn'}
                        >
                            Корзина
                        </NavLink>
                        <button 
                            onClick={handleLogout}
                            className="logout-button"
                        >
                            Выйти
                        </button>
                    </div>
                </nav>
                
                <main className="main-content">
                    <div className="page-container">
                        <Routes>
                            <Route path="/" element={<Navigate to="/products" replace />} />
                            <Route path="/products" element={<ProductsList />} />
                            <Route path="/cart" element={<Cart />} />
                        </Routes>
                    </div>
                </main>
            </div>
        </Router>
    )
}

export default App