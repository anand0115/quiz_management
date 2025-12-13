class AddCorrectAnswerToQuestions < ActiveRecord::Migration[8.1]
  def change
    add_column :questions, :correct_answer, :string
  end
end
