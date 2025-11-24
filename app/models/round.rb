class Round < ApplicationRecord
  belongs_to :game
  has_many :scores, dependent: :destroy
end
