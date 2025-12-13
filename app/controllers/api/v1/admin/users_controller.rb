module Api::V1::Admin
  class UsersController < ApplicationController
    before_action :authenticate_user!
    before_action :require_admin!
    skip_before_action :verify_authenticity_token

    def index
      @users = User.all.order(created_at: :desc)
      render json: @users, only: [:id, :email, :role, :created_at]
    end

    def destroy
      @user = User.find(params[:id])
      if @user.destroy
        render json: { message: "User deleted successfully" }
      else
        render json: { error: "Failed to delete user" }, status: :unprocessable_entity
      end
    end

  end
end
