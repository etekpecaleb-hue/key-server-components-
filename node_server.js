// ============================================
// NODE.JS EXPRESS SERVER - Complete Implementation
// ============================================

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

// ============================================
// APPLICATION SETUP
// ============================================

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// MIDDLEWARE
// ============================================

// Enable CORS for cross-origin requests
app.use(cors());

// Parse JSON bodies
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`📝 ${req.method} ${req.url}`);
    next();
});

// ============================================
// IN-MEMORY DATABASE
// ============================================

let users = [];
let posts = [];
let userIdCounter = 1;
let postIdCounter = 1;

// ============================================
// HELPER FUNCTIONS
// ============================================

const findUserById = (id) => {
    return users.find(user => user.id === id);
};

const findPostById = (id) => {
    return posts.find(post => post.id === id);
};

const validateUser = (data) => {
    const errors = [];
    if (!data.name) errors.push('Name is required');
    if (!data.email) errors.push('Email is required');
    if (data.email && !data.email.includes('@')) errors.push('Invalid email format');
    return errors;
};

// ============================================
// USER ROUTES
// ============================================

/**
 * GET /api/users
 * Fetch all users
 */
app.get('/api/users', (req, res) => {
    try {
        res.status(200).json({
            success: true,
            data: users,
            message: 'Users retrieved successfully',
            count: users.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: `Server error: ${error.message}`
        });
    }
});

/**
 * GET /api/users/:id
 * Fetch a single user by ID
 */
app.get('/api/users/:id', (req, res) => {
    try {
        const userId = parseInt(req.params.id);
        const user = findUserById(userId);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: user,
            message: 'User retrieved successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: `Server error: ${error.message}`
        });
    }
});

/**
 * POST /api/users
 * Create a new user
 * Body: { "name": "John", "email": "john@example.com" }
 */
app.post('/api/users', (req, res) => {
    try {
        const { name, email } = req.body;
        
        // Validate input
        const errors = validateUser(req.body);
        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors
            });
        }
        
        // Check if email already exists
        if (users.some(user => user.email === email)) {
            return res.status(409).json({
                success: false,
                message: 'Email already exists'
            });
        }
        
        // Create new user
        const newUser = {
            id: userIdCounter++,
            name,
            email,
            created_at: new Date().toISOString()
        };
        users.push(newUser);
        
        res.status(201).json({
            success: true,
            data: newUser,
            message: 'User created successfully'
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: `Server error: ${error.message}`
        });
    }
});

/**
 * PUT /api/users/:id
 * Update an existing user
 * Body: { "name": "John Updated", "email": "john.updated@example.com" }
 */
app.put('/api/users/:id', (req, res) => {
    try {
        const userId = parseInt(req.params.id);
        const { name, email } = req.body;
        
        const user = findUserById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        // Check if new email already exists
        if (email && users.some(u => u.email === email && u.id !== userId)) {
            return res.status(409).json({
                success: false,
                message: 'Email already exists'
            });
        }
        
        // Update fields
        if (name) user.name = name;
        if (email) user.email = email;
        user.updated_at = new Date().toISOString();
        
        res.status(200).json({
            success: true,
            data: user,
            message: 'User updated successfully'
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: `Server error: ${error.message}`
        });
    }
});

/**
 * DELETE /api/users/:id
 * Delete a user by ID
 */
app.delete('/api/users/:id', (req, res) => {
    try {
        const userId = parseInt(req.params.id);
        const userIndex = users.findIndex(u => u.id === userId);
        
        if (userIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        // Remove user
        users.splice(userIndex, 1);
        
        res.status(200).json({
            success: true,
            message: 'User deleted successfully'
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: `Server error: ${error.message}`
        });
    }
});

// ============================================
// POST ROUTES
// ============================================

/**
 * GET /api/posts
 * Fetch all posts
 */
app.get('/api/posts', (req, res) => {
    try {
        res.status(200).json({
            success: true,
            data: posts,
            message: 'Posts retrieved successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: `Server error: ${error.message}`
        });
    }
});

/**
 * GET /api/posts/:id
 * Fetch a single post by ID
 */
app.get('/api/posts/:id', (req, res) => {
    try {
        const postId = parseInt(req.params.id);
        const post = findPostById(postId);
        
        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: post,
            message: 'Post retrieved successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: `Server error: ${error.message}`
        });
    }
});

/**
 * POST /api/posts
 * Create a new post
 * Body: { "title": "My Post", "content": "Content here", "user_id": 1 }
 */
app.post('/api/posts', (req, res) => {
    try {
        const { title, content, user_id } = req.body;
        
        if (!title || !content) {
            return res.status(400).json({
                success: false,
                message: 'Title and content are required'
            });
        }
        
        // Verify user exists if user_id provided
        if (user_id && !findUserById(user_id)) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        const newPost = {
            id: postIdCounter++,
            title,
            content,
            user_id: user_id || null,
            created_at: new Date().toISOString()
        };
        posts.push(newPost);
        
        res.status(201).json({
            success: true,
            data: newPost,
            message: 'Post created successfully'
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: `Server error: ${error.message}`
        });
    }
});

/**
 * PUT /api/posts/:id
 * Update a post
 */
app.put('/api/posts/:id', (req, res) => {
    try {
        const postId = parseInt(req.params.id);
        const { title, content } = req.body;
        
        const post = findPostById(postId);
        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }
        
        if (title) post.title = title;
        if (content) post.content = content;
        post.updated_at = new Date().toISOString();
        
        res.status(200).json({
            success: true,
            data: post,
            message: 'Post updated successfully'
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: `Server error: ${error.message}`
        });
    }
});

/**
 * DELETE /api/posts/:id
 * Delete a post
 */
app.delete('/api/posts/:id', (req, res) => {
    try {
        const postId = parseInt(req.params.id);
        const postIndex = posts.findIndex(p => p.id === postId);
        
        if (postIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }
        
        posts.splice(postIndex, 1);
        
        res.status(200).json({
            success: true,
            message: 'Post deleted successfully'
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: `Server error: ${error.message}`
        });
    }
});

// ============================================
// HEALTH CHECK
// ============================================

app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        service: 'Node.js Express API',
        users_count: users.length,
        posts_count: posts.length,
        uptime: process.uptime()
    });
});

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
});

// ============================================
// SERVER STARTUP
// ============================================

app.listen(PORT, () => {
    console.log("=".repeat(50));
    console.log("🚀 Node.js Express Server");
    console.log("=".repeat(50));
    console.log(`📍 Running on: http://localhost:${PORT}`);
    console.log(`📋 API Documentation:`);
    console.log(`   GET    /api/users`);
    console.log(`   GET    /api/users/<id>`);
    console.log(`   POST   /api/users`);
    console.log(`   PUT    /api/users/<id>`);
    console.log(`   DELETE /api/users/<id>`);
    console.log(`   GET    /api/posts`);
    console.log(`   POST   /api/posts`);
    console.log(`   GET    /api/health`);
    console.log("=".repeat(50));
});

// ============================================
// EXPORTS FOR TESTING
// ============================================

module.exports = app;