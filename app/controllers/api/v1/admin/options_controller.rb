class Api::V1::Admin::OptionsController < ApplicationController
  skip_before_action :verify_authenticity_token
  before_action :authenticate_user!
  before_action :require_admin!
  before_action :set_question
  before_action :set_option, only: [:update, :destroy]

  def create
    option = @question.options.new(option_params)
    if option.save
      render json: option, status: :created
    else
      render json: { errors: option.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def update
    if @option.update(option_params)
      render json: @option
    else
      render json: { errors: @option.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    @option.destroy
    render json: { message: "Option deleted" }
  end

  private

  def set_question
    @question = Question.find(params[:question_id])
  end

  def set_option
    @option = @question.options.find(params[:id])
  end

  def option_params
    params.require(:option).permit(:content, :correct)
  end
end
