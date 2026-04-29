const pool = require('../config/database');

const PublicController = {
    async getHome(req, res) {
        try {
            const [featuredArticles] = await pool.query(`
                SELECT a.*, u.name as author_name, c.name as category_name,
                (SELECT COUNT(*) FROM likes WHERE content_id = a.id AND content_type = 'article') as likes_count
                FROM articles a
                LEFT JOIN users u ON a.user_id = u.id
                LEFT JOIN categories c ON a.category_id = c.id
                WHERE a.status = 'published'
                ORDER BY a.views DESC
                LIMIT 3
            `);

            const [activePrograms] = await pool.query(`
                SELECT p.*, c.name as category_name,
                (SELECT COALESCE(SUM(amount), 0) FROM donations WHERE program_id = p.id AND payment_status = 'completed') as raised_amount
                FROM programs p
                LEFT JOIN categories c ON p.category_id = c.id
                WHERE p.status = 'active'
                ORDER BY p.created_at DESC
                LIMIT 4
            `);

            const [upcomingEvents] = await pool.query(`
                SELECT e.*, c.name as category_name
                FROM events e
                LEFT JOIN categories c ON e.category_id = c.id
                WHERE e.status = 'upcoming' AND e.date >= NOW()
                ORDER BY e.date ASC
                LIMIT 3
            `);

            const [stats] = await pool.query(`
                SELECT 
                    (SELECT COUNT(*) FROM users) as total_users,
                    (SELECT COUNT(*) FROM articles WHERE status = 'published') as total_articles,
                    (SELECT COUNT(*) FROM donations WHERE payment_status = 'completed') as total_donors,
                    (SELECT COALESCE(SUM(amount), 0) FROM donations WHERE payment_status = 'completed') as total_raised
            `);

            res.json({
                success: true,
                data: {
                    featuredArticles,
                    activePrograms,
                    upcomingEvents,
                    stats: stats[0]
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch home data' });
        }
    },

    async search(req, res) {
        try {
            const { q, type } = req.query;
            const searchTerm = `%${q}%`;
            const results = {};

            if (!type || type === 'articles') {
                const [articles] = await pool.query(`
                    SELECT 'article' as type, id, title, excerpt as description, image, created_at
                    FROM articles
                    WHERE status = 'published' AND (title LIKE ? OR content LIKE ?)
                    LIMIT 10
                `, [searchTerm, searchTerm]);
                results.articles = articles;
            }

            if (!type || type === 'programs') {
                const [programs] = await pool.query(`
                    SELECT 'program' as type, id, title, description, image, created_at
                    FROM programs
                    WHERE status = 'active' AND (title LIKE ? OR description LIKE ?)
                    LIMIT 10
                `, [searchTerm, searchTerm]);
                results.programs = programs;
            }

            if (!type || type === 'events') {
                const [events] = await pool.query(`
                    SELECT 'event' as type, id, title, description, date, location, image, created_at
                    FROM events
                    WHERE status = 'upcoming' AND (title LIKE ? OR description LIKE ?)
                    LIMIT 10
                `, [searchTerm, searchTerm]);
                results.events = events;
            }

            res.json({ success: true, data: results });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Search failed' });
        }
    },

    async getSettings(req, res) {
        try {
            const [settings] = await pool.query('SELECT * FROM site_settings');
            const settingsObj = {};
            settings.forEach(s => {
                settingsObj[s.setting_key] = s.setting_value;
            });
            res.json({ success: true, data: settingsObj });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch settings' });
        }
    },

    async contact(req, res) {
        try {
            const { name, email, subject, message } = req.body;

            await pool.query(
                'INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)',
                [name, email, subject, message]
            );

            res.status(201).json({ success: true, message: 'Message sent successfully' });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to send message' });
        }
    }
};

module.exports = PublicController;
