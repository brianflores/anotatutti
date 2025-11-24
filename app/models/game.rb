class Game < ApplicationRecord
  belongs_to :session
  has_many :players, dependent: :destroy
  has_many :rounds, dependent: :destroy
  
  validates :name, presence: true
end
