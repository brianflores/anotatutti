## Requirements

This project is a web application that allows a group of friends to keep track of the score in their board/card games sessions. It should have a mobile first design, as the scoring will be mostly done in mobile devices.

The application should have the following features:
- Create a game session. The session should have a name, a description, a session code and a start date. 
- Each session should have a host, who will be the one to add games to the session.
- Each game should have a list of players, only the player name is required.
- Each game should have a list of rounds. In each round, each player should have a score.
- The host should be able to invite players to the game session in a view only mode. Invited users should authenticate using a session code and not required to sign in/up.
- The host should be able to add new games to the session. The host should be able to mark a session as 'finished'. Finished sessions should not be editable but visible in a dashboard.
- The dashboard should show a list of sessions, with the session name, description, start date, and number of games.
- The session view should show a list of games, with the game name, description, start date, and number of rounds.
- The game view should show a table of all players and their scores for each round. The game view should also display a line graph of player scores across rounds.
- The game view should have a button to add a new round.
- The game view should have a button to mark the game as 'finished'. Finished games should not be editable but visible in the session view.

## Tech Stack
- Ruby on Rails
- React
- Chart.js
- anything you like for styling.



