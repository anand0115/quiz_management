class Api::V1::QuizAttemptsController < ApplicationController
  skip_before_action :verify_authenticity_token
  before_action :authenticate_user!
  before_action :set_attempt, only: [:show, :finish]

  def create
    # Allow any authenticated user to attempt any quiz
    quiz = Quiz.find(params[:quiz_id])
    attempt = QuizAttempt.create!(quiz: quiz, user: current_user)
    render json: attempt, status: :created
  end

  def show
    render json: @attempt.as_json(include: { attempt_answers: { include: :question } })
  end

  def finish
    # Calculate score based on correct answers
    score = 0
    @attempt.attempt_answers.each do |ans|
      score += 1 if ans.is_correct
    end
    
    total_questions = @attempt.quiz.questions.count
    @attempt.update(score: score)
    
    render json: {
      score: score,
      total_score: total_questions,
      attempt_answers: @attempt.attempt_answers.as_json(include: { question: { include: :options } })
    }
  end

  private

  def set_attempt
    attempt_id = params[:id] || params[:quiz_attempt_id]
    @attempt = QuizAttempt.find(attempt_id)
  end
end
