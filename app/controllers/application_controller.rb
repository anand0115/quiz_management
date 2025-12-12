class ApplicationController < ActionController::Base
  # Only allow modern browsers supporting webp images, web push, badges, import maps, CSS nesting, and CSS :has.
  allow_browser versions: :modern
  before_action :authenticate_user!

  def require_admin!
    render json: { error: "Unauthorized" }, status: :unauthorized unless current_user.role == "admin"
  end
end
