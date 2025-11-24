class Api::PlayersController < ApplicationController
  before_action :authenticate_user!
  before_action :set_game
  before_action :check_ownership
  skip_before_action :verify_authenticity_token
  
  # POST /api/games/:game_id/players
  def create
    if @game.finished
      return render json: { error: 'Cannot add players to finished game' }, status: :unprocessable_entity
    end
    
    @player = @game.players.new(player_params)
    
    if @player.save
      render json: @player, status: :created
    else
      render json: { errors: @player.errors.full_messages }, status: :unprocessable_entity
    end
  end
  
  # DELETE /api/players/:id
  def destroy
    if @game.finished
      return render json: { error: 'Cannot remove players from finished game' }, status: :unprocessable_entity
    end
    
    @player = @game.players.find(params[:id])
    @player.destroy
    head :no_content
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Player not found' }, status: :not_found
  end
  
  private
  
  def set_game
    @game = Game.find(params[:game_id])
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Game not found' }, status: :not_found
  end
  
  def check_ownership
    session_obj = @game.session
    unless current_user && session_obj.user_id == current_user.id
      render json: { error: 'Unauthorized' }, status: :unauthorized
    end
  end
  
  def player_params
    params.require(:player).permit(:name)
  end
end
