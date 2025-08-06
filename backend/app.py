# app.py (Updated for new Google Gen AI SDK)
import os
import logging
from flask import Flask, request, jsonify
from flask_cors import CORS
from google import genai
from google.genai import types
from config import Config

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
app.config.from_object(Config)

# Enable CORS
CORS(app, origins=["http://localhost:3000"])

# Initialize Gemini client
client = genai.Client(api_key=Config.GEMINI_API_KEY)

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'AI-Powered Tutor Backend',
        'version': '1.0.0'
    }), 200

@app.route('/ask', methods=['POST'])
def ask_question():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'error': 'No JSON data provided',
                'message': 'Please send a JSON request with a question field'
            }), 400
        
        question = data.get('question', '').strip()
        
        if not question:
            return jsonify({
                'error': 'No question provided',
                'message': 'Please provide a question in the request body'
            }), 400
        
        logger.info(f"Received question: {question[:100]}...")
        
        # Create system instruction for educational context
        system_instruction = """You are an AI-powered tutor designed to help students learn effectively. 
        Your role is to:
        - Explain concepts clearly and simply
        - Provide step-by-step solutions when appropriate
        - Ask follow-up questions to ensure understanding
        - Encourage critical thinking
        - Be patient and supportive
        - Adapt your teaching style to the student's level
        
        Always maintain a friendly, encouraging, and educational tone. Focus on helping the student 
        understand the 'why' behind concepts, not just the 'what'."""
        
        # Generate response using new SDK
        response = client.models.generate_content(
            model='gemini-1.5-flash',
            contents=f"{system_instruction}\n\nStudent question: {question}",
            config=types.GenerateContentConfig(
                temperature=0.7,
                max_output_tokens=2048,
            )
        )
        
        ai_response = response.text
        logger.info(f"Generated response length: {len(ai_response)} characters")
        
        return jsonify({
            'success': True,
            'question': question,
            'answer': ai_response,
            'timestamp': request.environ.get('REQUEST_START_TIME', '')
        }), 200
        
    except Exception as e:
        logger.error(f"Error processing question: {str(e)}")
        
        # Handle specific API errors
        if "API_KEY" in str(e).upper():
            return jsonify({
                'error': 'API configuration error',
                'message': 'Invalid API key. Please check your Gemini API key configuration.'
            }), 500
        elif "RATE_LIMIT" in str(e).upper() or "quota" in str(e).lower():
            return jsonify({
                'error': 'Rate limit exceeded',
                'message': 'Too many requests. Please wait a moment and try again.'
            }), 429
        else:
            return jsonify({
                'error': 'Internal server error',
                'message': f'An error occurred: {str(e)}'
            }), 500

@app.route('/reset', methods=['POST'])
def reset_conversation():
    """Reset endpoint - for future use with chat sessions"""
    return jsonify({
        'success': True,
        'message': 'Conversation reset successfully'
    }), 200

if __name__ == '__main__':
    # Validate API key on startup
    if not Config.GEMINI_API_KEY:
        logger.error("GEMINI_API_KEY not found in environment variables")
        print("Error: Please set your GEMINI_API_KEY in the .env file")
        exit(1)
    
    print("🎓 AI-Powered Tutor Backend Starting...")
    print(f"🔧 Environment: {Config.FLASK_ENV}")
    print("📚 Ready to help students learn!")
    
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=(Config.FLASK_ENV == 'development')
    )
