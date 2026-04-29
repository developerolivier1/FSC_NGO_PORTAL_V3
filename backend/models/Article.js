const pool = require('../config/database');

const ArticleModel = {
    async create(articleData) {
        const { title, slug, content, excerpt, image, category_id, user_id, status = 'draft', tags } = articleData;
        
        const [result] = await pool.query(
            'INSERT INTO articles (title, slug, content, excerpt, image, category_id, user_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [title, slug, content, excerpt, image, category_id, user_id, status]
        );
        
        if (tags && tags.length > 0) {
            const tagValues = tags.map(tagId => [result.insertId, tagId]);
            await pool.query('INSERT INTO article_tags (article_id, tag_id) VALUES ?', [tagValues]);
        }
        
        return result.insertId;
    },

    async findById(id) {
        const [rows] = await pool.query(`
            SELECT a.*, u.name as author_name, c.name as category_name,
            (SELECT COUNT(*) FROM likes WHERE content_id = a.id AND content_type = 'article') as likes_count,
            (SELECT COUNT(*) FROM comments WHERE content_id = a.id AND content_type = 'article') as comments_count
            FROM articles a
            LEFT JOIN users u ON a.user_id = u.id
            LEFT JOIN categories c ON a.category_id = c.id
            WHERE a.id = ?
        `, [id]);
        return rows[0];
    },

    async findBySlug(slug) {
        const [rows] = await pool.query(`
            SELECT a.*, u.name as author_name, c.name as category_name,
            (SELECT COUNT(*) FROM likes WHERE content_id = a.id AND content_type = 'article') as likes_count,
            (SELECT COUNT(*) FROM comments WHERE content_id = a.id AND content_type = 'article') as comments_count
            FROM articles a
            LEFT JOIN users u ON a.user_id = u.id
            LEFT JOIN categories c ON a.category_id = c.id
            WHERE a.slug = ?
        `, [slug]);
        return rows[0];
    },

    async getAll(page = 1, limit = 10, filters = {}) {
        const offset = (page - 1) * limit;
        let whereClause = 'WHERE 1=1';
        const params = [];

        if (filters.status) {
            whereClause += ' AND a.status = ?';
            params.push(filters.status);
        }
        if (filters.category_id) {
            whereClause += ' AND a.category_id = ?';
            params.push(filters.category_id);
        }
        if (filters.search) {
            whereClause += ' AND (a.title LIKE ? OR a.content LIKE ?)';
            params.push(`%${filters.search}%`, `%${filters.search}%`);
        }

        const [rows] = await pool.query(`
            SELECT a.*, u.name as author_name, c.name as category_name,
            (SELECT COUNT(*) FROM likes WHERE content_id = a.id AND content_type = 'article') as likes_count,
            (SELECT COUNT(*) FROM comments WHERE content_id = a.id AND content_type = 'article') as comments_count
            FROM articles a
            LEFT JOIN users u ON a.user_id = u.id
            LEFT JOIN categories c ON a.category_id = c.id
            ${whereClause}
            ORDER BY a.created_at DESC
            LIMIT ? OFFSET ?
        `, [...params, limit, offset]);

        const [countResult] = await pool.query(`SELECT COUNT(*) as total FROM articles a ${whereClause}`, params);
        
        return { articles: rows, total: countResult[0].total };
    },

    async update(id, articleData) {
        const { title, slug, content, excerpt, image, category_id, status, tags } = articleData;
        
        await pool.query(
            'UPDATE articles SET title = ?, slug = ?, content = ?, excerpt = ?, image = ?, category_id = ?, status = ? WHERE id = ?',
            [title, slug, content, excerpt, image, category_id, status, id]
        );

        if (tags) {
            await pool.query('DELETE FROM article_tags WHERE article_id = ?', [id]);
            if (tags.length > 0) {
                const tagValues = tags.map(tagId => [id, tagId]);
                await pool.query('INSERT INTO article_tags (article_id, tag_id) VALUES ?', [tagValues]);
            }
        }

        return true;
    },

    async delete(id) {
        await pool.query('DELETE FROM articles WHERE id = ?', [id]);
        return true;
    },

    async incrementViews(id) {
        await pool.query('UPDATE articles SET views = views + 1 WHERE id = ?', [id]);
    },

    async count() {
        const [result] = await pool.query('SELECT COUNT(*) as count FROM articles WHERE status = "published"');
        return result[0].count;
    },

    async getMostLiked(limit = 5) {
        const [rows] = await pool.query(`
            SELECT a.id, a.title, a.image, COUNT(l.id) as likes
            FROM articles a
            LEFT JOIN likes l ON a.id = l.content_id AND l.content_type = 'article'
            WHERE a.status = 'published'
            GROUP BY a.id
            ORDER BY likes DESC
            LIMIT ?
        `, [limit]);
        return rows;
    }
};

module.exports = ArticleModel;
