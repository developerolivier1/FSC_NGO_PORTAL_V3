const pool = require('../config/database');

const CategoryController = {
    async create(req, res) {
        try {
            const { name, description } = req.body;
            const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

            const [result] = await pool.query(
                'INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)',
                [name, slug, description]
            );

            res.status(201).json({ success: true, message: 'Category created', data: { id: result.insertId } });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to create category' });
        }
    },

    async getAll(req, res) {
        try {
            const [categories] = await pool.query('SELECT * FROM categories ORDER BY name ASC');
            res.json({ success: true, data: categories });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch categories' });
        }
    },

    async getById(req, res) {
        try {
            const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [req.params.id]);
            if (rows.length === 0) {
                return res.status(404).json({ success: false, message: 'Category not found' });
            }
            res.json({ success: true, data: rows[0] });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch category' });
        }
    },

    async update(req, res) {
        try {
            const { name, description } = req.body;
            const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

            await pool.query('UPDATE categories SET name = ?, slug = ?, description = ? WHERE id = ?', [name, slug, description, req.params.id]);

            const [updated] = await pool.query('SELECT * FROM categories WHERE id = ?', [req.params.id]);
            res.json({ success: true, message: 'Category updated', data: updated[0] });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Update failed' });
        }
    },

    async delete(req, res) {
        try {
            await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
            res.json({ success: true, message: 'Category deleted' });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Delete failed' });
        }
    }
};

module.exports = CategoryController;
