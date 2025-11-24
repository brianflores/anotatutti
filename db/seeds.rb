# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).

# Clear existing data
Score.destroy_all
Round.destroy_all
Player.destroy_all
Game.destroy_all
Session.destroy_all
User.destroy_all

# Create users
user1 = User.create!(
  email: 'demo@example.com',
  password: 'password',
  password_confirmation: 'password'
)

user2 = User.create!(
  email: 'player2@example.com',
  password: 'password',
  password_confirmation: 'password'
)

puts "Created #{User.count} users"

# Create sessions for user1
session1 = user1.sessions.create!(
  name: 'Game Night - December 2024',
  start_date: 2.days.ago
)

session2 = user1.sessions.create!(
  name: 'Family Game Weekend',
  start_date: 1.week.ago,
  finished: true
)

puts "Created #{Session.count} sessions"

# Create games for session1
game1 = session1.games.create!(
  name: 'Catan',
  start_date: 2.days.ago
)

game2 = session1.games.create!(
  name: 'Poker',
  start_date: 2.days.ago,
  finished: true
)

# Create game for session2
game3 = session2.games.create!(
  name: 'Monopoly',
  start_date: 1.week.ago,
  finished: true
)

puts "Created #{Game.count} games"

# Create players for game1 (Catan)
alice = game1.players.create!(name: 'Alice')
bob = game1.players.create!(name: 'Bob')
charlie = game1.players.create!(name: 'Charlie')
diana = game1.players.create!(name: 'Diana')

# Create rounds and scores for game1
3.times do |i|
  round = game1.rounds.create!(round_number: i + 1)
  
  round.scores.create!(player: alice, value: rand(2..10))
  round.scores.create!(player: bob, value: rand(2..10))
  round.scores.create!(player: charlie, value: rand(2..10))
  round.scores.create!(player: diana, value: rand(2..10))
end

# Create players for game2 (Poker)
emma = game2.players.create!(name: 'Emma')
frank = game2.players.create!(name: 'Frank')
grace = game2.players.create!(name: 'Grace')

# Create rounds and scores for game2
5.times do |i|
  round = game2.rounds.create!(round_number: i + 1)
  
  round.scores.create!(player: emma, value: rand(5..20))
  round.scores.create!(player: frank, value: rand(5..20))
  round.scores.create!(player: grace, value: rand(5..20))
end

# Create players for game3 (Monopoly)
henry = game3.players.create!(name: 'Henry')
iris = game3.players.create!(name: 'Iris')
jack = game3.players.create!(name: 'Jack')

# Create rounds and scores for game3
4.times do |i|
  round = game3.rounds.create!(round_number: i + 1)
  
  round.scores.create!(player: henry, value: rand(10..100))
  round.scores.create!(player: iris, value: rand(10..100))
  round.scores.create!(player: jack, value: rand(10..100))
end

puts "Created #{Player.count} players"
puts "Created #{Round.count} rounds"
puts "Created #{Score.count} scores"

puts "\n✅ Seed data created successfully!"
puts "\nLogin with:"
puts "Email: demo@example.com"
puts "Password: password"
puts "\nSession codes:"
Session.all.each do |session|
  puts "- #{session.name}: #{session.session_code}"
end
