class Api::V1::QuizzesController < ApplicationController
  skip_before_action :verify_authenticity_token
  before_action :authenticate_user!

  def index
    # Show all available quizzes (not limited to assigned ones)
    # This allows users to see and attempt all quizzes
    quizzes = Quiz.all.includes(:questions).map do |quiz|
      quiz.as_json(include: { questions: { only: [:id], methods: [] } }).merge(
        questions_count: quiz.questions.count
      )
    end
    render json: quizzes
  end

  def show
    quiz = Quiz.find(params[:id])
    render json: quiz.as_json(include: { questions: { include: :options } })
  end
end
