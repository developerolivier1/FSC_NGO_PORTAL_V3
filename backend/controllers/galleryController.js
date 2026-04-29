const pool = require('../config/database');

const GalleryController = {
    async create(req, res) {
        try {
            const { title, description, category_id } = req.body;
            const image = req.file ? `/uploads/${req.file.filename}` : null;

            const [result] = await pool.query(
                'INSERT INTO gallery (title, image, description, category_id, user_id) VALUES (?, ?, ?, ?, ?)',
                [title, image, description, category_id, req.user.id]
            );

            res.status(201).json({ success: true, message: 'Image uploaded', data: { id: result.insertId } });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Upload failed' });
        }
    },

    async getAll(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 20;
            const offset = (page - 1) * limit;

            const [rows] = await pool.query(`
                SELECT g.*, u.name as author_name, c.name as category_name
                FROM gallery g
                LEFT JOIN users u ON g.user_id = u.id
                LEFT JOIN categories c ON g.category_id = c.id
                ORDER BY g.created_at DESC
                LIMIT ? OFFSET ?
            `, [limit, offset]);

            const [total] = await pool.query('SELECT COUNT(*) as count FROM gallery');

            res.json({
                success: true,
                data: rows,
                pagination: { page, limit, total: total[0].count, pages: Math.ceil(total[0].count / limit) }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch gallery' });
        }
    },

    async getById(req, res) {
        try {
            const [rows] = await pool.query(`
                SELECT g.*, u.name as author_name, c.name as category_name
                FROM gallery g
                LEFT JOIN users u ON g.user_id = u.id
                LEFT JOIN categories c ON g.category_id = c.id
                WHERE g.id = ?
            `, [req.params.id]);

            if (rows.length === 0) {
                return res.status(404).json({ success: false, message: 'Image not found' });
            }

            res.json({ success: true, data: rows[0] });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch image' });
        }
    },

    async delete(req, res) {
        try {
            await pool.query('DELETE FROM gallery WHERE id = ?', [req.params.id]);
            res.json({ success: true, message: 'Image deleted' });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Delete failed' });
        }
    }
};

module.exports = GalleryController;
