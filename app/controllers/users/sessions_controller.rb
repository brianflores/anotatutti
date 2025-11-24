class Users::SessionsController < Devise::SessionsController
  respond_to :json

  def create
    self.resource = warden.authenticate!(auth_options)
    sign_in(resource_name, resource)
    render json: { user: { email: resource.email } }, status: :ok
  end

  def destroy
    signed_out = (Devise.sign_out_all_scopes ? sign_out : sign_out(resource_name))
    reset_session
    render json: { message: 'Signed out successfully' }, status: :ok
  end

  private

  def respond_to_on_destroy
    head :no_content
  end
end
