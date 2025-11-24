class Api::SessionsController < ApplicationController
  before_action :authenticate_user!, except: [:join, :show]
  before_action :set_session, only: [:show, :update, :destroy, :finish]
  before_action :check_ownership, only: [:update, :destroy, :finish]
  skip_before_action :verify_authenticity_token
  respond_to :json
  
  # GET /api/sessions
  def index
    @sessions = current_user.sessions.order(created_at: :desc)
    render json: @sessions.as_json(include: { games: { only: [:id, :name, :finished] } })
  end
  
  # GET /api/sessions/:id
  def show
    if current_user && @session.user_id == current_user.id
      response_data = @session.as_json(
        include: { 
          games: { 
            include: { 
              players: { only: [:id, :name] },
              rounds: { only: [:id, :round_number] }
            }
          }
        }
      )
      response_data['view_only'] = false
      render json: response_data
    elsif session[:viewing_session_ids]&.include?(@session.id)
      # View-only mode via session code
      response_data = @session.as_json(
        include: { 
          games: { 
            include: { 
              players: { only: [:id, :name] },
              rounds: { only: [:id, :round_number] }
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
  
  # POST /api/sessions
  def create
    @session = current_user.sessions.new(session_params)
    @session.start_date ||= Time.current
    
    if @session.save
      render json: @session, status: :created
    else
      render json: { errors: @session.errors.full_messages }, status: :unprocessable_entity
    end
  end
  
  # PATCH/PUT /api/sessions/:id
  def update
    if @session.update(session_params)
      render json: @session
    else
      render json: { errors: @session.errors.full_messages }, status: :unprocessable_entity
    end
  end
  
  # DELETE /api/sessions/:id
  def destroy
    @session.destroy
    head :no_content
  end
  
  # POST /api/sessions/:id/finish
  def finish
    if @session.update(finished: true)
      render json: @session
    else
      render json: { errors: @session.errors.full_messages }, status: :unprocessable_entity
    end
  end
  
  # POST /api/sessions/join
  def join
    @session = Session.find_by(session_code: params[:session_code])
    
    if @session
      session[:viewing_session_ids] ||= []
      session[:viewing_session_ids] << @session.id unless session[:viewing_session_ids].include?(@session.id)
      render json: { session: @session, message: 'Joined session successfully' }
    else
      render json: { error: 'Invalid session code' }, status: :not_found
    end
  end
  
  private
  
  def set_session
    @session = Session.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Session not found' }, status: :not_found
  end
  
  def check_ownership
    unless current_user && @session.user_id == current_user.id
      render json: { error: 'Unauthorized' }, status: :unauthorized
    end
  end
  
  def session_params
    params.require(:session).permit(:name, :start_date)
  end
end
