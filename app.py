"""
Flask Web Application for Student Performance Prediction
"""

from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import os
import sys
from student_predictor import StudentPerformancePredictor

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for frontend-backend communication

# Initialize the ML model
predictor = StudentPerformancePredictor()

# Initialize model on startup
def initialize_model():
    """Initialize the ML model before handling any requests"""
    global predictor
    print("Initializing model...")
    
    # Try to load existing model, if not available, train a new one
    if not predictor.load_model():
        print("No existing model found. Training new model...")
        if predictor.train_model():
            predictor.save_model()
            print("Model trained and saved successfully!")
        else:
            print("Failed to train model!")
    else:
        print("Model loaded successfully!")

# Initialize model when app starts
initialize_model()

@app.route('/')
def home():
    """Serve the main page"""
    return render_template('index.html')

@app.route('/api/predict', methods=['POST'])
def predict():
    """API endpoint for making predictions"""
    try:
        # Get JSON data from request
        student_data = request.get_json()
        
        if not student_data:
            return jsonify({"error": "No data provided", "success": False}), 400
        
        # Make prediction using the model
        result = predictor.predict_single(student_data)
        
        if result.get("success", True):
            return jsonify(result)
        else:
            return jsonify(result), 400
            
    except Exception as e:
        return jsonify({"error": str(e), "success": False}), 500

@app.route('/api/features')
def get_features():
    """API endpoint to get feature information"""
    try:
        feature_info = predictor.get_feature_info()
        return jsonify({
            "features": feature_info,
            "success": True
        })
    except Exception as e:
        return jsonify({"error": str(e), "success": False}), 500

@app.route('/api/health')
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "model_trained": predictor.is_trained,
        "success": True
    })

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "Endpoint not found", "success": False}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({"error": "Internal server error", "success": False}), 500

if __name__ == '__main__':
    # Create templates directory if it doesn't exist
    if not os.path.exists('templates'):
        os.makedirs('templates')
    
    # Create static directory if it doesn't exist
    if not os.path.exists('static'):
        os.makedirs('static')
        os.makedirs('static/css')
        os.makedirs('static/js')
    
    print("Starting Student Performance Predictor Web App...")
    print("Access the application at: http://localhost:5000")
    
    # Run the Flask app
    app.run(debug=True, host='0.0.0.0', port=5000)