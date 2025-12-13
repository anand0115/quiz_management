class AddOptionIdToAttemptAnswers < ActiveRecord::Migration[8.1]
  def change
    add_reference :attempt_answers, :option, foreign_key: true, null: true
  end
end
