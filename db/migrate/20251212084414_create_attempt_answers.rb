class CreateAttemptAnswers < ActiveRecord::Migration[8.1]
  def change
    create_table :attempt_answers do |t|
      t.references :quiz_attempt, null: false, foreign_key: true
      t.references :question, null: false, foreign_key: true
      t.text :answer
      t.boolean :is_correct

      t.timestamps
    end
  end
end
