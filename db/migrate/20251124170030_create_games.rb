class CreateGames < ActiveRecord::Migration[8.1]
  def change
    create_table :games do |t|
      t.string :name
      t.datetime :start_date
      t.boolean :finished, default: false
      t.references :session, null: false, foreign_key: true

      t.timestamps
    end
  end
end
