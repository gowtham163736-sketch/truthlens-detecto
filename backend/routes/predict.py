from flask import Blueprint, request, jsonify
from services.predictor import predict_text
import datetime
import sqlite3
from config import Config

predict_bp = Blueprint('predict', __name__)

@predict_bp.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()
    if not data or 'text' not in data:
        return jsonify({'error': 'No text provided'}), 400
    
    text = data['text']
    try:
        result = predict_text(text)
        
        # Save to history DB
        try:
            conn = sqlite3.connect(Config.DB_PATH)
            cursor = conn.cursor()
            cursor.execute('''CREATE TABLE IF NOT EXISTS predictions 
                              (id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT, prediction TEXT, probability REAL, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP)''')
            cursor.execute('INSERT INTO predictions (text, prediction, probability) VALUES (?, ?, ?)',
                           (text, result['prediction'], result['probability']))
            conn.commit()
            conn.close()
        except Exception as e:
            print(f"Failed to log to db: {e}")
            
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@predict_bp.route('/history', methods=['GET'])
def history():
    try:
        conn = sqlite3.connect(Config.DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='predictions'")
        if not cursor.fetchone():
            return jsonify([])
            
        cursor.execute('SELECT text, prediction, probability, timestamp FROM predictions ORDER BY id DESC LIMIT 50')
        rows = cursor.fetchall()
        conn.close()
        
        history_data = [
            {'text': r[0][:150] + "..." if len(r[0])>150 else r[0], 'prediction': r[1], 'probability': r[2], 'timestamp': r[3]} 
            for r in rows
        ]
        return jsonify(history_data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
