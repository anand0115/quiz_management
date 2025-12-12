class Api::V1::QuizzesController < ApplicationController
  skip_before_action :verify_authenticity_token
  before_action :authenticate_user!

  def index
    quizzes = current_user.assigned_quizzes
    render json: quizzes
  end

  def show
    quiz = current_user.assigned_quizzes.find(params[:id])
    render json: quiz.as_json(include: { questions: { include: :options } })
  end
end
