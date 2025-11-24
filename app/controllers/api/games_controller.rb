class Api::GamesController < ApplicationController
  before_action :authenticate_user!, except: [:show]
  before_action :set_game, only: [:show, :update, :destroy, :finish]
  before_action :check_ownership, only: [:update, :destroy, :finish]
  skip_before_action :verify_authenticity_token
  
  # GET /api/sessions/:session_id/games
  def index
    @session = Session.find(params[:session_id])
    if current_user.id == @session.user_id
      @games = @session.games
      render json: @games
    else
      render json: { error: 'Unauthorized' }, status: :unauthorized
    end
  end
  
  # GET /api/games/:id
  def show
    session_obj = @game.session
    session_obj = @game.session
    if (current_user && session_obj.user_id == current_user.id)
      response_data = @game.as_json(
        include: {
          players: { only: [:id, :name] },
          rounds: {
            include: {
              scores: {
                only: [:id, :value, :player_id],
                include: {
                  player: { only: [:id, :name] }
                }
              }
            }
          }
        }
      )
      response_data['view_only'] = false
      render json: response_data
    elsif (session[:viewing_session_ids]&.include?(session_obj.id))
      response_data = @game.as_json(
        include: {
          players: { only: [:id, :name] },
          rounds: {
            include: {
              scores: {
                only: [:id, :value, :player_id],
                include: {
                  player: { only: [:id, :name] }
                }
              }
            }
          }
        }
      )
      response_data['view_only'] = true
      render json: response_data
    else
      render json: { error: 'Unauthorized' }, status: :unauthorized
    end
  end
  
  # POST /api/sessions/:session_id/games
  def create
    @session = Session.find(params[:session_id])
    
    if current_user.id != @session.user_id
      return render json: { error: 'Unauthorized' }, status: :unauthorized
    end
    
    if @session.finished
      return render json: { error: 'Cannot add games to finished session' }, status: :unprocessable_entity
    end
    
    @game = @session.games.new(game_params.except(:players))
    @game.start_date ||= Time.current
    
    if @game.save
      # Create players if provided
      if params[:game][:players].present?
        params[:game][:players].each do |player_name|
          @game.players.create(name: player_name)
        end
      end
      
      render json: @game.as_json(include: { players: { only: [:id, :name] } }), status: :created
    else
      render json: { errors: @game.errors.full_messages }, status: :unprocessable_entity
    end
  end
  
  # PATCH/PUT /api/games/:id
  def update
    if @game.update(game_params)
      render json: @game
    else
      render json: { errors: @game.errors.full_messages }, status: :unprocessable_entity
    end
  end
  
  # DELETE /api/games/:id
  def destroy
    @game.destroy
    head :no_content
  end
  
  # POST /api/games/:id/finish
  def finish
    if @game.update(finished: true)
      render json: @game
    else
      render json: { errors: @game.errors.full_messages }, status: :unprocessable_entity
    end
  end
  
  private
  
  def set_game
    @game = Game.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Game not found' }, status: :not_found
  end
  
  def check_ownership
    session_obj = @game.session
    unless current_user && session_obj.user_id == current_user.id
      render json: { error: 'Unauthorized' }, status: :unauthorized
    end
  end
  
  def game_params
    params.require(:game).permit(:name, :start_date, players: [])
  end
end
