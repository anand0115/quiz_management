class PagesController < ApplicationController
  skip_before_action :authenticate_user!
  
  def index
    # React SPA handles all routing
  end
end
