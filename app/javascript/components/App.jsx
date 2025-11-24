import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Dashboard from './Dashboard'
import SessionView from './SessionView'
import GameView from './GameView'
import Login from './auth/Login'
import Register from './auth/Register'
import SessionCodeAuth from './SessionCodeAuth'
import axios from 'axios'

// Set up axios defaults
axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest'

const App = () => {
    const [currentUser, setCurrentUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Check if user is logged in
        checkAuth()
    }, [])

    const checkAuth = async () => {
        try {
            // You can add an endpoint to check current user status
            const metaTag = document.querySelector('meta[name="current-user"]')
            if (metaTag) {
                setCurrentUser({ email: metaTag.content })
            }
        } catch (error) {
            console.error('Auth check failed:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-xl">Loading...</div>
            </div>
        )
    }

    return (
        <Router>
            <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
                <Routes>
                    <Route path="/login" element={<Login setCurrentUser={setCurrentUser} />} />
                    <Route path="/register" element={<Register setCurrentUser={setCurrentUser} />} />
                    <Route path="/join" element={<SessionCodeAuth />} />
                    <Route
                        path="/"
                        element={currentUser ? <Dashboard /> : <Navigate to="/login" />}
                    />
                    <Route
                        path="/sessions/:id"
                        element={<SessionView />}
                    />
                    <Route
                        path="/games/:id"
                        element={<GameView />}
                    />
                </Routes>
            </div>
        </Router>
    )
}

export default App
