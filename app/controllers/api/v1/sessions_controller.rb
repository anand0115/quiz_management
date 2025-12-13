class Api::V1::SessionsController < Devise::SessionsController
  skip_before_action :verify_authenticity_token
  skip_before_action :require_no_authentication, only: [:create]
  respond_to :json

  def create
    super
  end

  private

  def respond_with(resource, _opts = {})
    token = request.env['warden-jwt_auth.token']
    if resource && resource.persisted? && token.present?
      render json: {
        message: "Logged in successfully",
        user: resource.as_json(only: [:id, :email, :role, :created_at, :updated_at]),
        token: token
      }, status: :ok
    else
      render json: { message: "Invalid email or password" }, status: :unauthorized
    end
  end

  def respond_to_on_destroy
    render json: { message: "Logged out successfully" }, status: :ok
  end
end
