Rails.application.routes.draw do
  # Health check endpoint
  get "up" => "rails/health#show", as: :rails_health_check

  # Root route - React app
  root "pages#index"
  
  # API namespace
  namespace :api do
    namespace :v1 do
      # Devise JWT login/logout
      devise_scope :user do
        post "login", to: "sessions#create"
        delete "logout", to: "sessions#destroy"
      end

      # Admin-only routes
      namespace :admin do
        resources :users, only: [:index, :destroy]
        resources :quizzes do
          resources :questions, only: [:create, :update, :destroy] do
            resources :options, only: [:create, :update, :destroy]
          end
          post "assign", to: "quizzes#assign" # Assign quiz to users
        end
      end

      # User routes
      resources :quizzes, only: [:index, :show] do
        post "attempts", to: "quiz_attempts#create"   # Start attempt
      end

      resources :quiz_attempts, only: [:show] do
        post "finish", to: "quiz_attempts#finish"     # Submit attempt
        post "answers", to: "answers#create"         # Save answers
      end
    end
  end

  devise_for :users,
             controllers: { sessions: "users/sessions" }

  # Catch-all route for React Router (keep this last)
  match "*path", to: "pages#index", via: :all
end
