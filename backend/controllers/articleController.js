const ArticleModel = require('../models/Article');
const pool = require('../config/database');

const ArticleController = {
    async create(req, res) {
        try {
            const { title, content, excerpt, category_id, status, tags } = req.body;
            const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            const image = req.file ? `/uploads/${req.file.filename}` : null;

            const id = await ArticleModel.create({
                title,
                slug,
                content,
                excerpt,
                image,
                category_id,
                user_id: req.user.id,
                status,
                tags
            });

            res.status(201).json({ success: true, message: 'Article created', data: { id } });
        } catch (error) {
            console.error('Create article error:', error);
            res.status(500).json({ success: false, message: 'Failed to create article' });
        }
    },

    async getAll(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const filters = {
                status: req.user && (req.user.role === 'admin' || req.user.role === 'editor') ? req.query.status : 'published',
                category_id: req.query.category_id,
                search: req.query.search
            };

            const result = await ArticleModel.getAll(page, limit, filters);

            res.json({
                success: true,
                data: result.articles,
                pagination: {
                    page,
                    limit,
                    total: result.total,
                    pages: Math.ceil(result.total / limit)
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch articles' });
        }
    },

    async getById(req, res) {
        try {
            const article = await ArticleModel.findById(req.params.id);
            if (!article) {
                return res.status(404).json({ success: false, message: 'Article not found' });
            }

            await ArticleModel.incrementViews(req.params.id);
            article.views += 1;

            res.json({ success: true, data: article });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch article' });
        }
    },

    async getBySlug(req, res) {
        try {
            const article = await ArticleModel.findBySlug(req.params.slug);
            if (!article) {
                return res.status(404).json({ success: false, message: 'Article not found' });
            }

            await ArticleModel.incrementViews(article.id);

            res.json({ success: true, data: article });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch article' });
        }
    },

    async update(req, res) {
        try {
            const { title, content, excerpt, category_id, status, tags } = req.body;
            const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            const image = req.file ? `/uploads/${req.file.filename}` : req.body.existing_image;

            await ArticleModel.update(req.params.id, {
                title,
                slug,
                content,
                excerpt,
                image,
                category_id,
                status,
                tags
            });

            const article = await ArticleModel.findById(req.params.id);
            res.json({ success: true, message: 'Article updated', data: article });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Update failed' });
        }
    },

    async delete(req, res) {
        try {
            await ArticleModel.delete(req.params.id);
            res.json({ success: true, message: 'Article deleted' });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Delete failed' });
        }
    },

    async getStats(req, res) {
        try {
            const total = await ArticleModel.count();
            const mostLiked = await ArticleModel.getMostLiked(5);

            const [totalViews] = await pool.query('SELECT COALESCE(SUM(views), 0) as count FROM articles');

            res.json({
                success: true,
                data: {
                    total,
                    totalViews: totalViews[0].count,
                    mostLiked
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch stats' });
        }
    }
};

module.exports = ArticleController;
