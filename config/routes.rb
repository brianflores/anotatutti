Rails.application.routes.draw do
  get "home/index"
  devise_for :users, controllers: {
    sessions: 'users/sessions',
    registrations: 'users/registrations'
  }
  
  # API routes
  namespace :api do
    resources :sessions do
      member do
        post :finish
      end
      collection do
        post :join
      end
      resources :games, only: [:index, :create]
    end
    
    resources :games, only: [:show, :update, :destroy] do
      member do
        post :finish
      end
      resources :rounds, only: [:create]
      resources :players, only: [:create, :destroy]
    end
    
    resources :rounds, only: [:update, :destroy]
  end
  
  # Defines the root path route ("/")
  root "home#index"
  
  # React Router paths - render the React app for client-side routing
  get '/login', to: 'home#index'
  get '/register', to: 'home#index'
  get '/join', to: 'home#index'
  get '/sessions/:id', to: 'home#index'
  get '/games/:id', to: 'home#index'
end
