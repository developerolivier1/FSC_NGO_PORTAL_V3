const pool = require('../config/database');

const ProgramModel = {
    async create(programData) {
        const { title, slug, description, image, category_id, user_id, goal_amount, start_date, end_date } = programData;
        
        const [result] = await pool.query(
            'INSERT INTO programs (title, slug, description, image, category_id, user_id, goal_amount, start_date, end_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [title, slug, description, image, category_id, user_id, goal_amount || 0, start_date, end_date]
        );
        
        return result.insertId;
    },

    async findById(id) {
        const [rows] = await pool.query(`
            SELECT p.*, u.name as author_name, c.name as category_name,
            (SELECT COUNT(*) FROM likes WHERE content_id = p.id AND content_type = 'program') as likes_count,
            (SELECT COUNT(*) FROM comments WHERE content_id = p.id AND content_type = 'program') as comments_count,
            (SELECT COALESCE(SUM(amount), 0) FROM donations WHERE program_id = p.id AND payment_status = 'completed') as raised_amount
            FROM programs p
            LEFT JOIN users u ON p.user_id = u.id
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.id = ?
        `, [id]);
        return rows[0];
    },

    async findBySlug(slug) {
        const [rows] = await pool.query(`
            SELECT p.*, u.name as author_name, c.name as category_name,
            (SELECT COUNT(*) FROM likes WHERE content_id = p.id AND content_type = 'program') as likes_count,
            (SELECT COUNT(*) FROM comments WHERE content_id = p.id AND content_type = 'program') as comments_count
            FROM programs p
            LEFT JOIN users u ON p.user_id = u.id
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.slug = ?
        `, [slug]);
        return rows[0];
    },

    async getAll(page = 1, limit = 10, filters = {}) {
        const offset = (page - 1) * limit;
        let whereClause = 'WHERE 1=1';
        const params = [];

        if (filters.status) {
            whereClause += ' AND p.status = ?';
            params.push(filters.status);
        }
        if (filters.category_id) {
            whereClause += ' AND p.category_id = ?';
            params.push(filters.category_id);
        }
        if (filters.search) {
            whereClause += ' AND (p.title LIKE ? OR p.description LIKE ?)';
            params.push(`%${filters.search}%`, `%${filters.search}%`);
        }

        const [rows] = await pool.query(`
            SELECT p.*, u.name as author_name, c.name as category_name,
            (SELECT COUNT(*) FROM likes WHERE content_id = p.id AND content_type = 'program') as likes_count,
            (SELECT COALESCE(SUM(amount), 0) FROM donations WHERE program_id = p.id AND payment_status = 'completed') as raised_amount
            FROM programs p
            LEFT JOIN users u ON p.user_id = u.id
            LEFT JOIN categories c ON p.category_id = c.id
            ${whereClause}
            ORDER BY p.created_at DESC
            LIMIT ? OFFSET ?
        `, [...params, limit, offset]);

        const [countResult] = await pool.query(`SELECT COUNT(*) as total FROM programs p ${whereClause}`, params);
        
        return { programs: rows, total: countResult[0].total };
    },

    async update(id, programData) {
        const fields = [];
        const values = [];
        
        const allowedFields = ['title', 'slug', 'description', 'image', 'category_id', 'status', 'goal_amount', 'start_date', 'end_date'];
        
        Object.keys(programData).forEach(key => {
            if (allowedFields.includes(key) && programData[key] !== undefined) {
                fields.push(`${key} = ?`);
                values.push(programData[key]);
            }
        });
        
        if (fields.length === 0) return false;
        
        values.push(id);
        await pool.query(`UPDATE programs SET ${fields.join(', ')} WHERE id = ?`, values);
        return true;
    },

    async delete(id) {
        await pool.query('DELETE FROM programs WHERE id = ?', [id]);
        return true;
    },

    async count() {
        const [result] = await pool.query('SELECT COUNT(*) as count FROM programs WHERE status = "active"');
        return result[0].count;
    },

    async updateRaisedAmount(id) {
        await pool.query(`
            UPDATE programs p 
            SET p.raised_amount = (
                SELECT COALESCE(SUM(amount), 0) 
                FROM donations 
                WHERE program_id = ? AND payment_status = 'completed'
            )
            WHERE p.id = ?
        `, [id, id]);
    }
};

module.exports = ProgramModel;
