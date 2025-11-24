import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const Dashboard = () => {
    const [sessions, setSessions] = useState([])
    const [showModal, setShowModal] = useState(false)
    const [newSessionName, setNewSessionName] = useState('')
    const [loading, setLoading] = useState(true)
    const navigate = useNavigate()

    useEffect(() => {
        fetchSessions()
    }, [])

    const fetchSessions = async () => {
        try {
            const response = await axios.get('/api/sessions.json')
            setSessions(response.data)
            setLoading(false)
        } catch (err) {
            console.error('Error fetching sessions:', err)
            setError('Failed to load sessions')
            setLoading(false)
        }
    }

    const createSession = async (e) => {
        e.preventDefault()
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content
            const response = await axios.post('/api/sessions.json',
                { session: { name: newSessionName } },
                { headers: { 'X-CSRF-Token': csrfToken } }
            )
            setSessions([response.data, ...sessions])
            setNewSessionName('')
            setShowNewSessionModal(false)
        } catch (err) {
            console.error('Error creating session:', err)
            setError('Failed to create session')
        }
    }

    const handleLogout = async () => {
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content
            await axios.delete('/users/sign_out.json', {
                headers: { 'X-CSRF-Token': csrfToken }
            })
            // Redirect to login page after successful logout
            window.location.href = '/login'
        } catch (error) {
            console.error('Logout failed:', error)
            // Force redirect even if there's an error
            window.location.href = '/login'
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-2xl font-semibold text-gray-700">Loading...</div>
            </div>
        )
    }

    return (
        <div className="min-h-screen p-4 md:p-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                        My Sessions
                    </h1>
                    <button
                        onClick={handleLogout}
                        className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium"
                    >
                        Logout
                    </button>
                </div>

                <button
                    onClick={() => setShowModal(true)}
                    className="mb-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition transform hover:scale-105 shadow-lg"
                >
                    + New Session
                </button>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {sessions.map((session) => (
                        <Link
                            key={session.id}
                            to={`/sessions/${session.id}`}
                            className="bg-white rounded-xl shadow-lg p-6 hover:shadow-2xl transition transform hover:-translate-y-1"
                        >
                            <div className="flex justify-between items-start mb-3">
                                <h2 className="text-2xl font-bold text-gray-800">{session.name}</h2>
                                {session.finished && (
                                    <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded-full">
                                        Finished
                                    </span>
                                )}
                            </div>

                            <div className="space-y-2 text-gray-600">
                                <div className="flex items-center">
                                    <span className="font-medium">Code:</span>
                                    <span className="ml-2 font-mono bg-gray-100 px-2 py-1 rounded text-sm">
                                        {session.session_code}
                                    </span>
                                </div>
                                <div>
                                    <span className="font-medium">Games:</span> {session.games?.length || 0}
                                </div>
                                <div className="text-sm text-gray-500">
                                    {new Date(session.created_at).toLocaleDateString()}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                {sessions.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-xl text-gray-600">No sessions yet. Create one to get started!</p>
                    </div>
                )}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl p-8 max-w-md w-full">
                        <h2 className="text-3xl font-bold mb-4 text-gray-800">New Session</h2>
                        <form onSubmit={createSession} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Session Name
                                </label>
                                <input
                                    type="text"
                                    value={newSessionName}
                                    onChange={(e) => setNewSessionName(e.target.value)}
                                    required
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    placeholder="Game Night - Dec 2024"
                                />
                            </div>

                            <div className="flex space-x-3">
                                <button
                                    type="submit"
                                    className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-3 px-4 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition"
                                >
                                    Create
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 bg-gray-200 text-gray-700 font-semibold py-3 px-4 rounded-lg hover:bg-gray-300 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Dashboard
