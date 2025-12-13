class Api::V1::AnswersController < ApplicationController
  skip_before_action :verify_authenticity_token
  before_action :authenticate_user!
  before_action :set_attempt

  def create
    params[:answers].each do |ans|
      question = Question.find(ans[:question_id])
      option_id = nil
      is_correct = false
      answer_text = ans[:text_answer] || ""
      
      if question.mcq?
        option = question.options.find_by(id: ans[:option_id])
        option_id = option&.id
        is_correct = option&.correct || false
      elsif question.true_false?
        # For true/false, check against the correct_answer field or the option marked as correct
        if question.correct_answer.present?
          is_correct = answer_text.downcase == question.correct_answer.downcase
        else
          option = question.options.find_by(id: ans[:option_id])
          option_id = option&.id
          is_correct = option&.correct || false
        end
      else
        # Text answer - compare with correct_answer field
        is_correct = question.correct_answer.present? && answer_text.strip.downcase == question.correct_answer.strip.downcase
      end

      AttemptAnswer.create!(
        quiz_attempt: @attempt,
        question: question,
        option_id: option_id,
        answer: answer_text,
        is_correct: is_correct
      )
    end

    render json: { message: "Answers saved" }
  end

  private

  def set_attempt
    @attempt = QuizAttempt.find(params[:quiz_attempt_id])
  end
end
