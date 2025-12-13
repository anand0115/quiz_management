class Api::V1::Admin::QuizzesController < ApplicationController
  skip_before_action :verify_authenticity_token
  before_action :authenticate_user!
  before_action :require_admin!
  before_action :set_quiz, only: [:show, :update, :destroy, :assign]

  def index
    quizzes = Quiz.all.includes(:questions).map do |quiz|
      quiz.as_json.merge(questions_count: quiz.questions.count)
    end
    render json: quizzes
  end

  def show
    render json: @quiz.as_json(include: { questions: { include: :options } })
  end

  def create
    quiz = Quiz.new(quiz_params)
    if quiz.save
      render json: quiz, status: :created
    else
      render json: { errors: quiz.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def update
    if @quiz.update(quiz_params)
      render json: @quiz
    else
      render json: { errors: @quiz.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    @quiz.destroy
    render json: { message: "Quiz deleted" }
  end

  def assign
    user_ids = params[:user_ids] || []
    user_ids.each do |uid|
      QuizAssignment.find_or_create_by!(quiz_id: @quiz.id, user_id: uid)
    end
    render json: { message: "Quiz assigned to users" }
  end

  private

  def set_quiz
    @quiz = Quiz.find(params[:id])
  end

  def quiz_params
    params.require(:quiz).permit(:title, :description)
  end
end
