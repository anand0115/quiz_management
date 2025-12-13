# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).

# Create admin user
admin = User.find_or_create_by!(email: "admin@example.com") do |user|
  user.password = "password"
  user.password_confirmation = "password"
  user.role = "admin"
end

# Create regular users
user1 = User.find_or_create_by!(email: "alice@example.com") do |user|
  user.password = "password"
  user.password_confirmation = "password"
  user.role = "user"
end

user2 = User.find_or_create_by!(email: "bob@example.com") do |user|
  user.password = "password"
  user.password_confirmation = "password"
  user.role = "user"
end

user3 = User.find_or_create_by!(email: "charlie@example.com") do |user|
  user.password = "password"
  user.password_confirmation = "password"
  user.role = "user"
end

user4 = User.find_or_create_by!(email: "diana@example.com") do |user|
  user.password = "password"
  user.password_confirmation = "password"
  user.role = "user"
end

puts "✅ Users created successfully!"

# Create Quiz 1: General Knowledge
quiz1 = Quiz.find_or_create_by!(title: "General Knowledge Quiz") do |q|
  q.description = "Test your knowledge on various topics"
end

# Quiz 1: Question 1 - MCQ
q1_1 = Question.find_or_create_by!(quiz_id: quiz1.id, content: "What is the capital of France?") do |q|
  q.question_type = "mcq"
  q.correct_answer = nil
end

Option.find_or_create_by!(question_id: q1_1.id, content: "London") { |o| o.correct = false }
Option.find_or_create_by!(question_id: q1_1.id, content: "Paris") { |o| o.correct = true }
Option.find_or_create_by!(question_id: q1_1.id, content: "Berlin") { |o| o.correct = false }
Option.find_or_create_by!(question_id: q1_1.id, content: "Madrid") { |o| o.correct = false }

# Quiz 1: Question 2 - True/False
q1_2 = Question.find_or_create_by!(quiz_id: quiz1.id, content: "The Great Wall of China is visible from space.") do |q|
  q.question_type = "true_false"
  q.correct_answer = "false"
end

Option.find_or_create_by!(question_id: q1_2.id, content: "true") { |o| o.correct = false }
Option.find_or_create_by!(question_id: q1_2.id, content: "false") { |o| o.correct = true }

# Quiz 1: Question 3 - Text
q1_3 = Question.find_or_create_by!(quiz_id: quiz1.id, content: "What year did the Titanic sink?") do |q|
  q.question_type = "text"
  q.correct_answer = "1912"
end

# Create Quiz 2: Science Quiz
quiz2 = Quiz.find_or_create_by!(title: "Science Quiz") do |q|
  q.description = "Test your scientific knowledge"
end

# Quiz 2: Question 1 - MCQ
q2_1 = Question.find_or_create_by!(quiz_id: quiz2.id, content: "What is the chemical symbol for Gold?") do |q|
  q.question_type = "mcq"
  q.correct_answer = nil
end

Option.find_or_create_by!(question_id: q2_1.id, content: "Go") { |o| o.correct = false }
Option.find_or_create_by!(question_id: q2_1.id, content: "Gd") { |o| o.correct = false }
Option.find_or_create_by!(question_id: q2_1.id, content: "Au") { |o| o.correct = true }
Option.find_or_create_by!(question_id: q2_1.id, content: "Ag") { |o| o.correct = false }

# Quiz 2: Question 2 - True/False
q2_2 = Question.find_or_create_by!(quiz_id: quiz2.id, content: "Water boils at 100 degrees Celsius at sea level.") do |q|
  q.question_type = "true_false"
  q.correct_answer = "true"
end

Option.find_or_create_by!(question_id: q2_2.id, content: "true") { |o| o.correct = true }
Option.find_or_create_by!(question_id: q2_2.id, content: "false") { |o| o.correct = false }

# Quiz 2: Question 3 - Text
q2_3 = Question.find_or_create_by!(quiz_id: quiz2.id, content: "What is the powerhouse of the cell?") do |q|
  q.question_type = "text"
  q.correct_answer = "mitochondria"
end

# Create Quiz 3: History Quiz
quiz3 = Quiz.find_or_create_by!(title: "History Quiz") do |q|
  q.description = "Test your historical knowledge"
end

# Quiz 3: Question 1 - MCQ
q3_1 = Question.find_or_create_by!(quiz_id: quiz3.id, content: "In which year did World War II end?") do |q|
  q.question_type = "mcq"
  q.correct_answer = nil
end

Option.find_or_create_by!(question_id: q3_1.id, content: "1943") { |o| o.correct = false }
Option.find_or_create_by!(question_id: q3_1.id, content: "1944") { |o| o.correct = false }
Option.find_or_create_by!(question_id: q3_1.id, content: "1945") { |o| o.correct = true }
Option.find_or_create_by!(question_id: q3_1.id, content: "1946") { |o| o.correct = false }

# Quiz 3: Question 2 - True/False
q3_2 = Question.find_or_create_by!(quiz_id: quiz3.id, content: "The Roman Empire fell in 476 AD.") do |q|
  q.question_type = "true_false"
  q.correct_answer = "true"
end

Option.find_or_create_by!(question_id: q3_2.id, content: "true") { |o| o.correct = true }
Option.find_or_create_by!(question_id: q3_2.id, content: "false") { |o| o.correct = false }

# Quiz 3: Question 3 - Text
q3_3 = Question.find_or_create_by!(quiz_id: quiz3.id, content: "Who was the first President of the United States?") do |q|
  q.question_type = "text"
  q.correct_answer = "George Washington"
end

# Quiz 3: Question 4 - MCQ
q3_4 = Question.find_or_create_by!(quiz_id: quiz3.id, content: "The Renaissance began in which country?") do |q|
  q.question_type = "mcq"
  q.correct_answer = nil
end

Option.find_or_create_by!(question_id: q3_4.id, content: "France") { |o| o.correct = false }
Option.find_or_create_by!(question_id: q3_4.id, content: "Italy") { |o| o.correct = true }
Option.find_or_create_by!(question_id: q3_4.id, content: "Spain") { |o| o.correct = false }
Option.find_or_create_by!(question_id: q3_4.id, content: "Germany") { |o| o.correct = false }

puts "✅ Quizzes and questions created successfully!"

