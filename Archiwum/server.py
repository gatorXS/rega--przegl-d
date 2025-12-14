from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os

app = Flask(__name__)
CORS(app)  # Dodaje obsługę CORS

SAVE_DIR = r"C:\Users\TRON\Desktop\regal_przeglad\Archiwum_Przeglądów"
os.makedirs(SAVE_DIR, exist_ok=True)

@app.route('/save_report', methods=['POST'])
def save_report():
    try:
        data = request.json
        file_path = os.path.join(SAVE_DIR, "Archiwum_Przeglądów.json")

        with open(file_path, "w", encoding="utf-8") as file:
            json.dump(data, file, indent=4, ensure_ascii=False)

        return jsonify({"message": "Plik zapisany pomyślnie!", "path": file_path}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
