const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        methods: ['GET', 'POST']
    }
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const SecurityMiddleware = require('./middleware/security');
app.use(SecurityMiddleware.helmet);
app.use(SecurityMiddleware.xssClean);
app.use(SecurityMiddleware.rateLimiter);

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const articleRoutes = require('./routes/articles');
const programRoutes = require('./routes/programs');
const eventRoutes = require('./routes/events');
const galleryRoutes = require('./routes/gallery');
const donationRoutes = require('./routes/donations');
const commentRoutes = require('./routes/comments');
const categoryRoutes = require('./routes/categories');
const analyticsRoutes = require('./routes/analytics');
const publicRoutes = require('./routes/public');
const passwordResetRoutes = require('./routes/passwordReset');
const smsRoutes = require('./routes/sms');
const chatRoutes = require('./routes/chat');
const notificationRoutes = require('./routes/notifications');
const sitemapRoutes = require('./routes/sitemap');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/programs', programRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/password-reset', passwordResetRoutes);
app.use('/api/sms', smsRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/', sitemapRoutes);

const userSockets = new Map();
const socketUsers = new Map();

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('authenticate', (userId) => {
        userSockets.set(userId, socket.id);
        socketUsers.set(socket.id, userId);
        socket.userId = userId;
        console.log(`User ${userId} authenticated`);
        
        socket.join(`user_${userId}`);
    });

    socket.on('join_conversation', (conversationId) => {
        socket.join(`conversation_${conversationId}`);
        console.log(`Socket joined conversation: ${conversationId}`);
    });

    socket.on('leave_conversation', (conversationId) => {
        socket.leave(`conversation_${conversationId}`);
    });

    socket.on('send_message', (data) => {
        const { conversationId, message, senderId, senderName } = data;
        
        io.to(`conversation_${conversationId}`).emit('new_message', {
            conversationId,
            message,
            senderId,
            senderName,
            timestamp: new Date().toISOString()
        });
    });

    socket.on('typing', (data) => {
        const { conversationId, userId, userName } = data;
        socket.to(`conversation_${conversationId}`).emit('user_typing', {
            conversationId,
            userId,
            userName
        });
    });

    socket.on('stop_typing', (data) => {
        const { conversationId, userId } = data;
        socket.to(`conversation_${conversationId}`).emit('user_stop_typing', {
            conversationId,
            userId
        });
    });

    socket.on('send_to_user', (data) => {
        const { targetUserId, event, payload } = data;
        io.to(`user_${targetUserId}`).emit(event, payload);
    });

    socket.on('new_donation', (data) => {
        io.to('admin').emit('donation_update', data);
    });

    socket.on('new_comment', (data) => {
        io.to(data.contentType).emit('comment_added', data);
    });

    socket.on('like_update', (data) => {
        io.to(data.contentType).emit('likes_updated', data);
    });

    socket.on('disconnect', () => {
        if (socket.userId) {
            userSockets.delete(socket.userId);
        }
        socketUsers.delete(socket.id);
        console.log('User disconnected:', socket.id);
    });
});

app.set('io', io);

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'FSC NGO Portal API is running' });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        success: false, 
        message: 'Internal Server Error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
});

app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), (req, res) => {
    const PaymentService = require('./services/paymentService');
    const signature = req.headers['stripe-signature'];
    
    try {
        PaymentService.handleStripeWebhook(req.body, signature);
        res.json({ received: true });
    } catch (error) {
        console.error('Webhook error:', error);
        res.status(400).json({ error: 'Webhook error' });
    }
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

module.exports = app;
