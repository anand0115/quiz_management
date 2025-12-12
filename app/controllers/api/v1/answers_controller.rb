class Api::V1::AnswersController < ApplicationController
  skip_before_action :verify_authenticity_token
  before_action :authenticate_user!
  before_action :set_attempt

  def create
    params[:answers].each do |ans|
      question = Question.find(ans[:question_id])
      is_correct = if question.mcq? || question.true_false?
                     question.options.find_by(id: ans[:option_id])&.correct || false
                   else
                     ans[:text_answer].strip.downcase == question.options.first&.content&.strip&.downcase
                   end

      AttemptAnswer.create!(
        quiz_attempt: @attempt,
        question: question,
        answer: ans[:text_answer] || "",
        is_correct:
      )
    end

    render json: { message: "Answers saved" }
  end

  private

  def set_attempt
    @attempt = QuizAttempt.find(params[:quiz_attempt_id])
  end
end
