class User < ApplicationRecord
  # Include default devise modules. Others available are:
  # :confirmable, :lockable, :timeoutable, :trackable and :omniauthable
  include Devise::JWT::RevocationStrategies::JTIMatcher

  devise :database_authenticatable, :registerable,
       :recoverable, :rememberable, :validatable,
       :jwt_authenticatable,
       jwt_revocation_strategy: self
  
  before_create { self.role ||= "user" }

  has_many :quiz_assignments
  has_many :assigned_quizzes, through: :quiz_assignments, source: :quiz

  has_many :quiz_attempts

  def admin?
    role == "admin"
  end

end
