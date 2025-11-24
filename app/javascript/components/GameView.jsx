import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import ScoreChart from './charts/ScoreChart'

const GameView = () => {
    const { id } = useParams()
    const [game, setGame] = useState(null)
    const [newRoundScores, setNewRoundScores] = useState({})
    const [loading, setLoading] = useState(true)
    const [isOwner, setIsOwner] = useState(true)

    useEffect(() => {
        fetchGame()
    }, [id])

    const fetchGame = async () => {
        try {
            const response = await axios.get(`/api/games/${id}.json`)
            setGame(response.data)
            setIsOwner(response.data.view_only !== true)
            // Initialize new round scores
            const initialScores = {}
            response.data.players?.forEach(player => {
                initialScores[player.id] = 0
            })
            setNewRoundScores(initialScores)
        } catch (error) {
            console.error('Failed to fetch game:', error)
        } finally {
            setLoading(false)
        }
    }

    const addRound = async () => {
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content
            await axios.post(`/api/games/${id}/rounds.json`, {
                scores: newRoundScores
            }, {
                headers: { 'X-CSRF-Token': csrfToken }
            })

            // Reset scores
            const resetScores = {}
            game.players.forEach(player => {
                resetScores[player.id] = 0
            })
            setNewRoundScores(resetScores)

            fetchGame()
        } catch (error) {
            console.error('Failed to add round:', error)
        }
    }

    const finishGame = async () => {
        if (confirm('Are you sure you want to finish this game?')) {
            try {
                const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content
                await axios.post(`/api/games/${id}/finish.json`, {}, {
                    headers: { 'X-CSRF-Token': csrfToken }
                })
                fetchGame()
            } catch (error) {
                console.error('Failed to finish game:', error)
            }
        }
    }

    const updateNewRoundScore = (playerId, value) => {
        setNewRoundScores({
            ...newRoundScores,
            [playerId]: parseInt(value) || 0
        })
    }

    const calculatePlayerTotal = (playerId) => {
        if (!game.rounds) return 0

        let total = 0
        game.rounds.forEach(round => {
            const score = round.scores?.find(s => s.player_id === playerId)
            if (score) total += score.value || 0
        })
        return total
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-2xl font-semibold text-gray-700">Loading...</div>
            </div>
        )
    }

    if (!game) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-xl text-red-600">Game not found</div>
            </div>
        )
    }

    return (
        <div className="min-h-screen p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                <Link
                    to={`/sessions/${game.session_id}`}
                    className="text-indigo-600 hover:text-indigo-700 font-medium mb-4 inline-block"
                >
                    ← Back to Session
                </Link>

                <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 mb-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                        <div>
                            <h1 className="text-4xl font-bold text-gray-800 mb-2">{game.name}</h1>
                            {game.finished && (
                                <span className="bg-green-100 text-green-800 text-sm font-semibold px-3 py-1 rounded-full">
                                    Finished
                                </span>
                            )}
                        </div>

                        {isOwner && !game.finished && (
                            <button
                                onClick={finishGame}
                                className="mt-4 md:mt-0 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition font-semibold"
                            >
                                Finish Game
                            </button>
                        )}
                    </div>
                </div>

                {/* Score Chart */}
                {game.rounds && game.rounds.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 mb-6">
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">Score Progression</h2>
                        <ScoreChart game={game} />
                    </div>
                )}

                {/* Score Table */}
                <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 overflow-x-auto">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Scores</h2>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-max">
                            <thead>
                                <tr className="border-b-2 border-gray-300">
                                    <th className="px-4 py-3 text-left font-bold text-gray-700">Round</th>
                                    {game.players?.map(player => (
                                        <th key={player.id} className="px-4 py-3 text-center font-bold text-gray-700">
                                            {player.name}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {game.rounds?.map((round) => (
                                    <tr key={round.id} className="border-b border-gray-200 hover:bg-gray-50">
                                        <td className="px-4 py-3 font-medium text-gray-600">
                                            Round {round.round_number}
                                        </td>
                                        {game.players?.map(player => {
                                            const score = round.scores?.find(s => s.player_id === player.id)
                                            return (
                                                <td key={player.id} className="px-4 py-3 text-center text-lg">
                                                    {score?.value || 0}
                                                </td>
                                            )
                                        })}
                                    </tr>
                                ))}

                                {/* New Round Input */}
                                {isOwner && !game.finished && (
                                    <tr className="border-b-2 border-indigo-300 bg-indigo-50">
                                        <td className="px-4 py-3 font-bold text-indigo-700">
                                            New Round
                                        </td>
                                        {game.players?.map(player => (
                                            <td key={player.id} className="px-4 py-3 text-center">
                                                <input
                                                    type="number"
                                                    value={newRoundScores[player.id] || 0}
                                                    onChange={(e) => updateNewRoundScore(player.id, e.target.value)}
                                                    className="w-20 px-2 py-2 text-center border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                />
                                            </td>
                                        ))}
                                    </tr>
                                )}

                                {/* Totals */}
                                <tr className="bg-gradient-to-r from-indigo-100 to-purple-100 font-bold text-lg">
                                    <td className="px-4 py-4 text-gray-800">Total</td>
                                    {game.players?.map(player => (
                                        <td key={player.id} className="px-4 py-4 text-center text-indigo-900">
                                            {calculatePlayerTotal(player.id)}
                                        </td>
                                    ))}
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {isOwner && !game.finished && (
                        <div className="mt-6">
                            <button
                                onClick={addRound}
                                className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-3 px-8 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition transform hover:scale-105 shadow-lg"
                            >
                                Add Round
                            </button>
                        </div>
                    )}

                    {(!game.rounds || game.rounds.length === 0) && (
                        <div className="text-center py-8">
                            <p className="text-xl text-gray-600">No rounds yet. Add a round to start tracking scores!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default GameView
