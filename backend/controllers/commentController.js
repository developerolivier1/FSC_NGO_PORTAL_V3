const pool = require('../config/database');

const CommentController = {
    async create(req, res) {
        try {
            const { content_id, content_type, comment, parent_id } = req.body;
            const user_id = req.user.id;

            const [result] = await pool.query(
                'INSERT INTO comments (user_id, content_id, content_type, comment, parent_id) VALUES (?, ?, ?, ?, ?)',
                [user_id, content_id, content_type, comment, parent_id || null]
            );

            const [newComment] = await pool.query(`
                SELECT c.*, u.name as user_name, u.avatar as user_avatar
                FROM comments c
                LEFT JOIN users u ON c.user_id = u.id
                WHERE c.id = ?
            `, [result.insertId]);

            res.status(201).json({ success: true, message: 'Comment added', data: newComment[0] });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to add comment' });
        }
    },

    async getByContent(req, res) {
        try {
            const { content_id, content_type } = req.params;

            const [comments] = await pool.query(`
                SELECT c.*, u.name as user_name, u.avatar as user_avatar
                FROM comments c
                LEFT JOIN users u ON c.user_id = u.id
                WHERE c.content_id = ? AND c.content_type = ? AND c.is_approved = true AND c.parent_id IS NULL
                ORDER BY c.created_at DESC
            `, [content_id, content_type]);

            for (let comment of comments) {
                const [replies] = await pool.query(`
                    SELECT c.*, u.name as user_name, u.avatar as user_avatar
                    FROM comments c
                    LEFT JOIN users u ON c.user_id = u.id
                    WHERE c.parent_id = ? AND c.is_approved = true
                    ORDER BY c.created_at ASC
                `, [comment.id]);
                comment.replies = replies;
            }

            res.json({ success: true, data: comments });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch comments' });
        }
    },

    async delete(req, res) {
        try {
            const comment = await pool.query('SELECT * FROM comments WHERE id = ?', [req.params.id]);
            
            if (comment[0].length === 0) {
                return res.status(404).json({ success: false, message: 'Comment not found' });
            }

            if (comment[0][0].user_id !== req.user.id && req.user.role !== 'admin') {
                return res.status(403).json({ success: false, message: 'Not authorized' });
            }

            await pool.query('DELETE FROM comments WHERE id = ?', [req.params.id]);
            res.json({ success: true, message: 'Comment deleted' });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Delete failed' });
        }
    }
};

module.exports = CommentController;
