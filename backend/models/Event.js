const pool = require('../config/database');

const EventModel = {
    async create(eventData) {
        const { title, slug, description, date, location, image, category_id, user_id, max_participants, start_date, end_date } = eventData;
        
        const [result] = await pool.query(
            'INSERT INTO events (title, slug, description, date, location, image, category_id, user_id, max_participants) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [title, slug, description, date, location, image, category_id, user_id, max_participants]
        );
        
        return result.insertId;
    },

    async findById(id) {
        const [rows] = await pool.query(`
            SELECT e.*, u.name as author_name, c.name as category_name,
            (SELECT COUNT(*) FROM likes WHERE content_id = e.id AND content_type = 'event') as likes_count,
            (SELECT COUNT(*) FROM comments WHERE content_id = e.id AND content_type = 'event') as comments_count
            FROM events e
            LEFT JOIN users u ON e.user_id = u.id
            LEFT JOIN categories c ON e.category_id = c.id
            WHERE e.id = ?
        `, [id]);
        return rows[0];
    },

    async findBySlug(slug) {
        const [rows] = await pool.query(`
            SELECT e.*, u.name as author_name, c.name as category_name,
            (SELECT COUNT(*) FROM likes WHERE content_id = e.id AND content_type = 'event') as likes_count
            FROM events e
            LEFT JOIN users u ON e.user_id = u.id
            LEFT JOIN categories c ON e.category_id = c.id
            WHERE e.slug = ?
        `, [slug]);
        return rows[0];
    },

    async getAll(page = 1, limit = 10, filters = {}) {
        const offset = (page - 1) * limit;
        let whereClause = 'WHERE 1=1';
        const params = [];

        if (filters.status) {
            whereClause += ' AND e.status = ?';
            params.push(filters.status);
        }
        if (filters.category_id) {
            whereClause += ' AND e.category_id = ?';
            params.push(filters.category_id);
        }
        if (filters.search) {
            whereClause += ' AND (e.title LIKE ? OR e.description LIKE ?)';
            params.push(`%${filters.search}%`, `%${filters.search}%`);
        }
        if (filters.upcoming) {
            whereClause += ' AND e.date >= NOW()';
        }

        const [rows] = await pool.query(`
            SELECT e.*, u.name as author_name, c.name as category_name,
            (SELECT COUNT(*) FROM likes WHERE content_id = e.id AND content_type = 'event') as likes_count
            FROM events e
            LEFT JOIN users u ON e.user_id = u.id
            LEFT JOIN categories c ON e.category_id = c.id
            ${whereClause}
            ORDER BY e.date ASC
            LIMIT ? OFFSET ?
        `, [...params, limit, offset]);

        const [countResult] = await pool.query(`SELECT COUNT(*) as total FROM events e ${whereClause}`, params);
        
        return { events: rows, total: countResult[0].total };
    },

    async update(id, eventData) {
        const fields = [];
        const values = [];
        
        const allowedFields = ['title', 'slug', 'description', 'date', 'location', 'image', 'category_id', 'status', 'max_participants'];
        
        Object.keys(eventData).forEach(key => {
            if (allowedFields.includes(key) && eventData[key] !== undefined) {
                fields.push(`${key} = ?`);
                values.push(eventData[key]);
            }
        });
        
        if (fields.length === 0) return false;
        
        values.push(id);
        await pool.query(`UPDATE events SET ${fields.join(', ')} WHERE id = ?`, values);
        return true;
    },

    async delete(id) {
        await pool.query('DELETE FROM events WHERE id = ?', [id]);
        return true;
    },

    async count() {
        const [result] = await pool.query('SELECT COUNT(*) as count FROM events WHERE status = "upcoming"');
        return result[0].count;
    },

    async updateParticipants(id) {
        await pool.query(`
            UPDATE events e 
            SET e.current_participants = (
                SELECT COUNT(*) 
                FROM event_participants 
                WHERE event_id = ? AND status = 'registered'
            )
            WHERE e.id = ?
        `, [id, id]);
    }
};

module.exports = EventModel;
