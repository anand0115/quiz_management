class Api::V1::SessionsController < Devise::SessionsController
  skip_before_action :verify_authenticity_token
  respond_to :json

  def create
    super
  end

  private

  def respond_with(resource, _opts = {})
    # Extract JWT token from Authorization header if present
    token = request.env['warden-jwt_auth.token']
    
    render json: {
      message: "Logged in successfully",
      user: resource.as_json(only: [:id, :email, :role, :created_at, :updated_at]),
      token: token
    }, status: :ok
  end

  def respond_to_on_destroy
    render json: { message: "Logged out successfully" }, status: :ok
  end
end
