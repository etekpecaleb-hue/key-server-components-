# ============================================
# PYTHON FLASK SERVER - Complete Implementation
# ============================================

from flask import Flask, request, jsonify
from flask_cors import CORS
import json
from datetime import datetime

# ============================================
# APPLICATION SETUP
# ============================================

app = Flask(__name__)
CORS(app)  # Enable CORS for cross-origin requests

# ============================================
# IN-MEMORY DATABASE
# ============================================

users = []
posts = []

# ============================================
# HELPER FUNCTIONS
# ============================================

def find_user_by_id(user_id):
    """Find a user by ID"""
    return next((u for u in users if u['id'] == user_id), None)

def validate_user_data(data):
    """Validate user input data"""
    errors = []
    if not data.get('name'):
        errors.append('Name is required')
    if not data.get('email'):
        errors.append('Email is required')
    return errors

# ============================================
# USER ROUTES
# ============================================

@app.route('/api/users', methods=['GET'])
def get_users():
    """
    GET /api/users
    Fetch all users
    """
    try:
        return jsonify({
            'success': True,
            'data': users,
            'message': 'Users retrieved successfully',
            'count': len(users)
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Server error: {str(e)}'
        }), 500

@app.route('/api/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    """
    GET /api/users/{id}
    Fetch a single user by ID
    """
    try:
        user = find_user_by_id(user_id)
        if not user:
            return jsonify({
                'success': False,
                'message': 'User not found'
            }), 404
        
        return jsonify({
            'success': True,
            'data': user,
            'message': 'User retrieved successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Server error: {str(e)}'
        }), 500

@app.route('/api/users', methods=['POST'])
def create_user():
    """
    POST /api/users
    Create a new user
    Body: { "name": "John", "email": "john@example.com" }
    """
    try:
        data = request.get_json()
        
        # Validate input
        errors = validate_user_data(data)
        if errors:
            return jsonify({
                'success': False,
                'message': 'Validation failed',
                'errors': errors
            }), 400
        
        # Check if email already exists
        if any(u['email'] == data['email'] for u in users):
            return jsonify({
                'success': False,
                'message': 'Email already exists'
            }), 409
        
        # Create new user
        new_user = {
            'id': len(users) + 1,
            'name': data['name'],
            'email': data['email'],
            'created_at': datetime.now().isoformat() + 'Z'
        }
        users.append(new_user)
        
        return jsonify({
            'success': True,
            'data': new_user,
            'message': 'User created successfully'
        }), 201
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Server error: {str(e)}'
        }), 500

@app.route('/api/users/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    """
    PUT /api/users/{id}
    Update an existing user
    Body: { "name": "John Updated", "email": "john.updated@example.com" }
    """
    try:
        data = request.get_json()
        user = find_user_by_id(user_id)
        
        if not user:
            return jsonify({
                'success': False,
                'message': 'User not found'
            }), 404
        
        # Update fields
        if 'name' in data:
            user['name'] = data['name']
        if 'email' in data:
            # Check if new email already exists
            if any(u['email'] == data['email'] and u['id'] != user_id for u in users):
                return jsonify({
                    'success': False,
                    'message': 'Email already exists'
                }), 409
            user['email'] = data['email']
        
        user['updated_at'] = datetime.now().isoformat() + 'Z'
        
        return jsonify({
            'success': True,
            'data': user,
            'message': 'User updated successfully'
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Server error: {str(e)}'
        }), 500

@app.route('/api/users/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    """
    DELETE /api/users/{id}
    Delete a user by ID
    """
    try:
        global users
        user = find_user_by_id(user_id)
        
        if not user:
            return jsonify({
                'success': False,
                'message': 'User not found'
            }), 404
        
        # Remove user
        users = [u for u in users if u['id'] != user_id]
        
        return jsonify({
            'success': True,
            'message': 'User deleted successfully'
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Server error: {str(e)}'
        }), 500

# ============================================
# POST ROUTES
# ============================================

@app.route('/api/posts', methods=['GET'])
def get_posts():
    """GET all posts"""
    try:
        return jsonify({
            'success': True,
            'data': posts,
            'message': 'Posts retrieved successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Server error: {str(e)}'
        }), 500

@app.route('/api/posts', methods=['POST'])
def create_post():
    """Create a new post"""
    try:
        data = request.get_json()
        
        if not data.get('title') or not data.get('content'):
            return jsonify({
                'success': False,
                'message': 'Title and content are required'
            }), 400
        
        new_post = {
            'id': len(posts) + 1,
            'title': data['title'],
            'content': data['content'],
            'user_id': data.get('user_id'),
            'created_at': datetime.now().isoformat() + 'Z'
        }
        posts.append(new_post)
        
        return jsonify({
            'success': True,
            'data': new_post,
            'message': 'Post created successfully'
        }), 201
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Server error: {str(e)}'
        }), 500

# ============================================
# HEALTH CHECK
# ============================================

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat() + 'Z',
        'service': 'Python Flask API',
        'users_count': len(users),
        'posts_count': len(posts)
    }), 200

# ============================================
# ERROR HANDLING
# ============================================

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'success': False,
        'message': 'Route not found'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        'success': False,
        'message': 'Internal server error'
    }), 500

# ============================================
# SERVER STARTUP
# ============================================

if __name__ == '__main__':
    print("=" * 50)
    print("🐍 Python Flask Server")
    print("=" * 50)
    print(f"📍 Running on: http://localhost:5000")
    print(f"📋 API Documentation:")
    print(f"   GET    /api/users")
    print(f"   GET    /api/users/<id>")
    print(f"   POST   /api/users")
    print(f"   PUT    /api/users/<id>")
    print(f"   DELETE /api/users/<id>")
    print(f"   GET    /api/posts")
    print(f"   POST   /api/posts")
    print(f"   GET    /api/health")
    print("=" * 50)
    
    app.run(host='0.0.0.0', port=5000, debug=True)