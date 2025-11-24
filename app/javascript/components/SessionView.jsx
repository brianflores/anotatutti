import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const SessionView = () => {
    const { id } = useParams()
    const [session, setSession] = useState(null)
    const [showModal, setShowModal] = useState(false)
    const [gameName, setGameName] = useState('')
    const [players, setPlayers] = useState(['', ''])
    const [loading, setLoading] = useState(true)
    const [isOwner, setIsOwner] = useState(true)
    const navigate = useNavigate()

    useEffect(() => {
        fetchSession()
    }, [id])

    const fetchSession = async () => {
        try {
            const response = await axios.get(`/api/sessions/${id}.json`)
            setSession(response.data)
            // Explicitly check if view_only is true
            setIsOwner(response.data.view_only !== true)
            setLoading(false)
        } catch (err) {
            console.error('Error fetching session:', err)
            setError('Failed to load session')
            setLoading(false)
        }
    }

    const createGame = async (e) => {
        e.preventDefault()
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content
            const response = await axios.post(`/api/sessions/${id}/games.json`, {
                game: {
                    name: newGameName,
                    players_attributes: players.map(p => ({ name: p.trim() })).filter(p => p.name !== '')
                }
            }, {
                headers: { 'X-CSRF-Token': csrfToken }
            })

            // Refresh session data
            fetchSession()
            setNewGameName('')
            setPlayers(['', ''])
            setShowNewGameModal(false)
        } catch (err) {
            console.error('Error creating game:', err)
            setError('Failed to create game')
        }
    }

    const finishSession = async () => {
        if (confirm('Are you sure you want to finish this session?')) {
            try {
                const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content
                await axios.post(`/api/sessions/${id}/finish.json`, {}, {
                    headers: { 'X-CSRF-Token': csrfToken }
                })
                fetchSession()
            } catch (error) {
                console.error('Failed to finish session:', error)
            }
        }
    }

    const addPlayerField = () => {
        setPlayers([...players, ''])
    }

    const updatePlayer = (index, value) => {
        const newPlayers = [...players]
        newPlayers[index] = value
        setPlayers(newPlayers)
    }

    const removePlayer = (index) => {
        if (players.length > 2) {
            setPlayers(players.filter((_, i) => i !== index))
        }
    }

    if (loading) {
        return <div className="flex items-center justify-center min-h-screen">
            <div className="text-2xl font-semibold text-gray-700">Loading...</div>
        </div>
    }

    if (!session) {
        return <div className="flex items-center justify-center min-h-screen">
            <div className="text-xl text-red-600">Session not found</div>
        </div>
    }

    return (
        <div className="min-h-screen p-4 md:p-8">
            <div className="max-w-6xl mx-auto">
                <Link to="/" className="text-indigo-600 hover:text-indigo-700 font-medium mb-4 inline-block">
                    ← Back to Dashboard
                </Link>

                <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 mb-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
                        <div>
                            <h1 className="text-4xl font-bold text-gray-800 mb-2">{session.name}</h1>
                            {session.finished && (
                                <span className="bg-green-100 text-green-800 text-sm font-semibold px-3 py-1 rounded-full">
                                    Finished
                                </span>
                            )}
                        </div>

                        <div className="mt-4 md:mt-0 flex flex-col items-end space-y-2">
                            <div className="bg-indigo-100 px-4 py-2 rounded-lg">
                                <span className="text-sm text-indigo-700 font-medium">Session Code:</span>
                                <span className="ml-2 text-xl font-bold font-mono text-indigo-900">
                                    {session.session_code}
                                </span>
                            </div>
                            {isOwner && !session.finished && (
                                <button
                                    onClick={finishSession}
                                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
                                >
                                    Finish Session
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {isOwner && !session.finished && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="mb-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition transform hover:scale-105 shadow-lg"
                    >
                        + New Game
                    </button>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {session.games?.map((game) => (
                        <Link
                            key={game.id}
                            to={`/games/${game.id}`}
                            className="bg-white rounded-xl shadow-lg p-6 hover:shadow-2xl transition transform hover:-translate-y-1"
                        >
                            <div className="flex justify-between items-start mb-3">
                                <h2 className="text-2xl font-bold text-gray-800">{game.name}</h2>
                                {game.finished && (
                                    <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded-full">
                                        Finished
                                    </span>
                                )}
                            </div>

                            <div className="space-y-2 text-gray-600">
                                <div>
                                    <span className="font-medium">Players:</span> {game.players?.length || 0}
                                </div>
                                <div>
                                    <span className="font-medium">Rounds:</span> {game.rounds?.length || 0}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                {(!session.games || session.games.length === 0) && (
                    <div className="text-center py-12">
                        <p className="text-xl text-gray-600">No games yet. Create one to start tracking scores!</p>
                    </div>
                )}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
                    <div className="bg-white rounded-2xl p-8 max-w-md w-full my-8">
                        <h2 className="text-3xl font-bold mb-4 text-gray-800">New Game</h2>
                        <form onSubmit={createGame} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Game Name
                                </label>
                                <input
                                    type="text"
                                    value={gameName}
                                    onChange={(e) => setGameName(e.target.value)}
                                    required
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    placeholder="Catan, Poker, etc."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Players
                                </label>
                                {players.map((player, index) => (
                                    <div key={index} className="flex space-x-2 mb-2">
                                        <input
                                            type="text"
                                            value={player}
                                            onChange={(e) => updatePlayer(index, e.target.value)}
                                            className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            placeholder={`Player ${index + 1}`}
                                        />
                                        {players.length > 2 && (
                                            <button
                                                type="button"
                                                onClick={() => removePlayer(index)}
                                                className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                                            >
                                                ×
                                            </button>
                                        )}
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    onClick={addPlayerField}
                                    className="text-indigo-600 hover:text-indigo-700 font-medium text-sm"
                                >
                                    + Add Player
                                </button>
                            </div>

                            <div className="flex space-x-3">
                                <button
                                    type="submit"
                                    className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-3 px-4 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition"
                                >
                                    Create Game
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

export default SessionView
