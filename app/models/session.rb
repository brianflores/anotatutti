class Session < ApplicationRecord
  belongs_to :user
  has_many :games, dependent: :destroy
  
  validates :name, presence: true
  validates :session_code, presence: true, uniqueness: true
  
  before_validation :generate_session_code, on: :create
  
  private
  
  def generate_session_code
    self.session_code ||= loop do
      code = SecureRandom.alphanumeric(6).upcase
      break code unless Session.exists?(session_code: code)
    end
  end
end
