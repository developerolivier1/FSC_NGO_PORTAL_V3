const pool = require('../config/database');

const LikeController = {
    async toggle(req, res) {
        try {
            const { content_id, content_type } = req.body;
            const user_id = req.user.id;

            const [existing] = await pool.query(
                'SELECT * FROM likes WHERE user_id = ? AND content_id = ? AND content_type = ?',
                [user_id, content_id, content_type]
            );

            if (existing.length > 0) {
                await pool.query(
                    'DELETE FROM likes WHERE user_id = ? AND content_id = ? AND content_type = ?',
                    [user_id, content_id, content_type]
                );

                const [countResult] = await pool.query(
                    'SELECT COUNT(*) as count FROM likes WHERE content_id = ? AND content_type = ?',
                    [content_id, content_type]
                );

                res.json({ success: true, message: 'Unliked', liked: false, count: countResult[0].count });
            } else {
                await pool.query(
                    'INSERT INTO likes (user_id, content_id, content_type) VALUES (?, ?, ?)',
                    [user_id, content_id, content_type]
                );

                const [countResult] = await pool.query(
                    'SELECT COUNT(*) as count FROM likes WHERE content_id = ? AND content_type = ?',
                    [content_id, content_type]
                );

                res.json({ success: true, message: 'Liked', liked: true, count: countResult[0].count });
            }
        } catch (error) {
            res.status(500).json({ success: false, message: 'Operation failed' });
        }
    },

    async check(req, res) {
        try {
            const { content_id, content_type } = req.params;

            const [existing] = await pool.query(
                'SELECT * FROM likes WHERE user_id = ? AND content_id = ? AND content_type = ?',
                [req.user.id, content_id, content_type]
            );

            const [countResult] = await pool.query(
                'SELECT COUNT(*) as count FROM likes WHERE content_id = ? AND content_type = ?',
                [content_id, content_type]
            );

            res.json({ success: true, liked: existing.length > 0, count: countResult[0].count });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Check failed' });
        }
    },

    async getUserLikes(req, res) {
        try {
            const [likes] = await pool.query(`
                SELECT l.*, 
                    CASE 
                        WHEN l.content_type = 'article' THEN (SELECT title FROM articles WHERE id = l.content_id)
                        WHEN l.content_type = 'program' THEN (SELECT title FROM programs WHERE id = l.content_id)
                        WHEN l.content_type = 'event' THEN (SELECT title FROM events WHERE id = l.content_id)
                    END as content_title
                FROM likes l
                WHERE l.user_id = ?
                ORDER BY l.created_at DESC
            `, [req.user.id]);

            res.json({ success: true, data: likes });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch likes' });
        }
    }
};

module.exports = LikeController;
