import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'

const SessionCodeAuth = () => {
    const [sessionCode, setSessionCode] = useState('')
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content
            const response = await axios.post('/api/sessions/join.json',
                { session_code: sessionCode },
                {
                    headers: {
                        'X-CSRF-Token': csrfToken,
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    }
                }
            )

            navigate(`/sessions/${response.data.session.id}`)
        } catch (err) {
            console.error('Join error:', err)
            setError('Invalid session code')
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 space-y-6">
                <div className="text-center">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                        Join Session
                    </h1>
                    <p className="mt-2 text-gray-600">Enter the session code to view scores</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Session Code
                        </label>
                        <input
                            type="text"
                            value={sessionCode}
                            onChange={(e) => setSessionCode(e.target.value.toUpperCase())}
                            required
                            maxLength={6}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition text-center text-2xl font-mono tracking-widest"
                            placeholder="ABC123"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold py-3 px-4 rounded-lg hover:from-purple-700 hover:to-pink-700 transition transform hover:scale-105"
                    >
                        Join Session
                    </button>
                </form>

                <div className="text-center">
                    <Link to="/login" className="text-purple-600 hover:text-purple-700 font-medium">
                        Back to Login
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default SessionCodeAuth
