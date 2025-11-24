class Api::RoundsController < ApplicationController
  before_action :authenticate_user!
  before_action :set_round, only: [:update, :destroy]
  before_action :check_ownership
  skip_before_action :verify_authenticity_token
  
  # POST /api/games/:game_id/rounds
  def create
    @game = Game.find(params[:game_id])
    
    if @game.finished
      return render json: { error: 'Cannot add rounds to finished game' }, status: :unprocessable_entity
    end
    
    # Get the next round number
    next_round_number = (@game.rounds.maximum(:round_number) || 0) + 1
    
    @round = @game.rounds.new(round_number: next_round_number)
    
    if @round.save
      # Create scores for all players
      if params[:scores].present?
        params[:scores].each do |player_id, score_value|
          player = @game.players.find(player_id)
          @round.scores.create(player: player, value: score_value)
        end
      end
      
      render json: @round.as_json(include: { scores: { include: :player } }), status: :created
    else
      render json: { errors: @round.errors.full_messages }, status: :unprocessable_entity
    end
  end
  
  # PATCH/PUT /api/rounds/:id
  def update
    if @round.game.finished
      return render json: { error: 'Cannot update rounds in finished game' }, status: :unprocessable_entity
    end
    
    if params[:scores].present?
      params[:scores].each do |player_id, score_value|
        score = @round.scores.find_or_initialize_by(player_id: player_id)
        score.value = score_value
        score.save
      end
    end
    
    render json: @round.as_json(include: { scores: { include: :player } })
  end
  
  # DELETE /api/rounds/:id
  def destroy
    if @round.game.finished
      return render json: { error: 'Cannot delete rounds from finished game' }, status: :unprocessable_entity
    end
    
    @round.destroy
    head :no_content
  end
  
  private
  
  def set_round
    @round = Round.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Round not found' }, status: :not_found
  end
  
  def check_ownership
    game = @round ? @round.game : Game.find(params[:game_id])
    session_obj = game.session
    
    unless current_user && session_obj.user_id == current_user.id
      render json: { error: 'Unauthorized' }, status: :unauthorized
    end
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Game not found' }, status: :not_found
  end
end
