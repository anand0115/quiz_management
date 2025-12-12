class Api::V1::QuizAttemptsController < ApplicationController
  skip_before_action :verify_authenticity_token
  before_action :authenticate_user!
  before_action :set_attempt, only: [:show, :finish]

  def create
    quiz = current_user.assigned_quizzes.find(params[:quiz_id])
    attempt = QuizAttempt.create!(quiz: quiz, user: current_user)
    render json: attempt, status: :created
  end

  def show
    render json: @attempt.as_json(include: { attempt_answers: { include: :question } })
  end

  def finish
    # calculate score
    score = 0
    @attempt.attempt_answers.each do |ans|
      score += 1 if ans.is_correct
    end
    @attempt.update(score: score)
    render json: { score: score }
  end

  private

  def set_attempt
    @attempt = QuizAttempt.find(params[:id])
  end
end
