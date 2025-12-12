class QuizAssignment < ApplicationRecord
  belongs_to :quiz
  belongs_to :user
end
