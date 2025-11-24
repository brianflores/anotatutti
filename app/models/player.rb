class Player < ApplicationRecord
  belongs_to :game
  has_many :scores, dependent: :destroy
  
  validates :name, presence: true
end
