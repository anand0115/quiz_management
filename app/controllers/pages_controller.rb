class PagesController < ApplicationController
  skip_before_action :authenticate_user!
  
  def index
    # Always render HTML regardless of requested format
    respond_to do |format|
      format.html { render :index }
      format.json { render :index, content_type: "text/html" }
      format.any  { render :index, content_type: "text/html" }
    end
  end
end
