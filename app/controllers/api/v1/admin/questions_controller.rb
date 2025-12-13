class Api::V1::Admin::QuestionsController < ApplicationController
  skip_before_action :verify_authenticity_token
  before_action :authenticate_user!
  before_action :require_admin!
  before_action :set_quiz
  before_action :set_question, only: [:update, :destroy]

  def create
    question = @quiz.questions.new(question_params)
    if question.save
      # Ensure True/False options exist and reflect correct_answer
      if question.question_type == "true_false"
        # Create options only if none exist
        if question.options.count == 0
          question.options.create!(content: "True", correct: question.correct_answer.to_s.downcase == 'true')
          question.options.create!(content: "False", correct: question.correct_answer.to_s.downcase == 'false')
        else
          # Update existing options' correctness based on correct_answer if present
          if question.correct_answer.present?
            question.options.where("lower(content) = ?", "true").update_all(correct: question.correct_answer.to_s.downcase == 'true')
            question.options.where("lower(content) = ?", "false").update_all(correct: question.correct_answer.to_s.downcase == 'false')
          end
        end
      end

      render json: question.reload.as_json(include: :options), status: :created
    else
      render json: { errors: question.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def update
    previous_type = @question.question_type
    if @question.update(question_params)
      # If question type changed to true_false, ensure options exist
      if @question.question_type == "true_false"
        if @question.options.count == 0
          @question.options.create!(content: "True", correct: @question.correct_answer.to_s.downcase == 'true')
          @question.options.create!(content: "False", correct: @question.correct_answer.to_s.downcase == 'false')
        else
          if @question.correct_answer.present?
            @question.options.where("lower(content) = ?", "true").update_all(correct: @question.correct_answer.to_s.downcase == 'true')
            @question.options.where("lower(content) = ?", "false").update_all(correct: @question.correct_answer.to_s.downcase == 'false')
          end
        end
      end

      render json: @question.as_json(include: :options)
    else
      render json: { errors: @question.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    @question.destroy
    render json: { message: "Question deleted" }
  end

  private

  def set_quiz
    @quiz = Quiz.find(params[:quiz_id])
  end

  def set_question
    @question = @quiz.questions.find(params[:id])
  end

  def question_params
    params.require(:question).permit(:content, :question_type, :correct_answer)
  end
end
