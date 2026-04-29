const pool = require('../config/database');
const ArticleModel = require('../models/Article');
const ProgramModel = require('../models/Program');
const EventModel = require('../models/Event');
const UserModel = require('../models/User');

const AnalyticsController = {
    async getDashboard(req, res) {
        try {
            const totalUsers = await UserModel.count();
            const totalArticles = await ArticleModel.count();
            const totalPrograms = await ProgramModel.count();
            const totalEvents = await EventModel.count();

            const [totalDonations] = await pool.query('SELECT COUNT(*) as count, COALESCE(SUM(amount), 0) as amount FROM donations WHERE payment_status = "completed"');
            const [totalViews] = await pool.query('SELECT COALESCE(SUM(views), 0) as views FROM articles');
            const [totalLikes] = await pool.query('SELECT COUNT(*) as likes FROM likes');
            const [totalComments] = await pool.query('SELECT COUNT(*) as comments FROM comments');

            const [recentUsers] = await pool.query('SELECT id, name, email, created_at FROM users ORDER BY created_at DESC LIMIT 5');
            const [recentDonations] = await pool.query(`
                SELECT d.*, p.title as program_title, u.name as donor
                FROM donations d
                LEFT JOIN programs p ON d.program_id = p.id
                LEFT JOIN users u ON d.user_id = u.id
                WHERE d.payment_status = 'completed'
                ORDER BY d.created_at DESC
                LIMIT 5
            `);

            res.json({
                success: true,
                data: {
                    totals: {
                        users: totalUsers,
                        articles: totalArticles,
                        programs: totalPrograms,
                        events: totalEvents,
                        donations: totalDonations[0].count,
                        totalAmount: totalDonations[0].amount,
                        views: totalViews[0].views,
                        likes: totalLikes[0].likes,
                        comments: totalComments[0].comments
                    },
                    recentUsers,
                    recentDonations
                }
            });
        } catch (error) {
            console.error('Analytics error:', error);
            res.status(500).json({ success: false, message: 'Failed to fetch analytics' });
        }
    },

    async getCharts(req, res) {
        try {
            const [monthlyUsers] = await pool.query(`
                SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as count
                FROM users
                WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
                GROUP BY DATE_FORMAT(created_at, '%Y-%m')
                ORDER BY month ASC
            `);

            const [monthlyDonations] = await pool.query(`
                SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as count, SUM(amount) as amount
                FROM donations
                WHERE payment_status = 'completed' AND created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
                GROUP BY DATE_FORMAT(created_at, '%Y-%m')
                ORDER BY month ASC
            `);

            const [contentTypeStats] = await pool.query(`
                SELECT content_type, COUNT(*) as count
                FROM likes
                GROUP BY content_type
            `);

            const [topLikedContent] = await pool.query(`
                SELECT 'article' as type, id, title, COUNT(l.id) as likes
                FROM articles a
                LEFT JOIN likes l ON a.id = l.content_id AND l.content_type = 'article'
                WHERE a.status = 'published'
                GROUP BY a.id
                ORDER BY likes DESC
                LIMIT 5
            `);

            res.json({
                success: true,
                data: {
                    monthlyUsers,
                    monthlyDonations,
                    contentTypeStats,
                    topLikedContent
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch chart data' });
        }
    },

    async trackEvent(req, res) {
        try {
            const { event_type, event_data } = req.body;
            const user_id = req.user ? req.user.id : null;
            const ip_address = req.ip;
            const user_agent = req.headers['user-agent'];

            await pool.query(
                'INSERT INTO analytics (event_type, event_data, user_id, ip_address, user_agent) VALUES (?, ?, ?, ?, ?)',
                [event_type, JSON.stringify(event_data), user_id, ip_address, user_agent]
            );

            res.json({ success: true });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Tracking failed' });
        }
    }
};

module.exports = AnalyticsController;
