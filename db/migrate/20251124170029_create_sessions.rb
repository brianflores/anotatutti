class CreateSessions < ActiveRecord::Migration[8.1]
  def change
    create_table :sessions do |t|
      t.string :name
      t.string :session_code
      t.datetime :start_date
      t.boolean :finished, default: false
      t.references :user, null: false, foreign_key: true

      t.timestamps
    end
    
    add_index :sessions, :session_code, unique: true
  end
end
