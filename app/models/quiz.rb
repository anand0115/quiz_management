class Quiz < ApplicationRecord
  has_many :questions, dependent: :destroy
  has_many :quiz_assignments
  has_many :assigned_users, through: :quiz_assignments, source: :user
  has_many :quiz_attempts
end
