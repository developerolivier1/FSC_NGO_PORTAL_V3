const ProgramModel = require('../models/Program');

const ProgramController = {
    async create(req, res) {
        try {
            const { title, description, category_id, goal_amount, start_date, end_date } = req.body;
            const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            const image = req.file ? `/uploads/${req.file.filename}` : null;

            const id = await ProgramModel.create({
                title,
                slug,
                description,
                image,
                category_id,
                user_id: req.user.id,
                goal_amount,
                start_date,
                end_date
            });

            res.status(201).json({ success: true, message: 'Program created', data: { id } });
        } catch (error) {
            console.error('Create program error:', error);
            res.status(500).json({ success: false, message: 'Failed to create program' });
        }
    },

    async getAll(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const filters = {
                status: req.query.status,
                category_id: req.query.category_id,
                search: req.query.search
            };

            const result = await ProgramModel.getAll(page, limit, filters);

            res.json({
                success: true,
                data: result.programs,
                pagination: {
                    page,
                    limit,
                    total: result.total,
                    pages: Math.ceil(result.total / limit)
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch programs' });
        }
    },

    async getById(req, res) {
        try {
            const program = await ProgramModel.findById(req.params.id);
            if (!program) {
                return res.status(404).json({ success: false, message: 'Program not found' });
            }
            res.json({ success: true, data: program });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch program' });
        }
    },

    async getBySlug(req, res) {
        try {
            const program = await ProgramModel.findBySlug(req.params.slug);
            if (!program) {
                return res.status(404).json({ success: false, message: 'Program not found' });
            }
            res.json({ success: true, data: program });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch program' });
        }
    },

    async update(req, res) {
        try {
            const { title, description, category_id, goal_amount, start_date, end_date, status } = req.body;
            const slug = title ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : undefined;
            const image = req.file ? `/uploads/${req.file.filename}` : req.body.existing_image;

            await ProgramModel.update(req.params.id, {
                title,
                slug,
                description,
                image,
                category_id,
                goal_amount,
                start_date,
                end_date,
                status
            });

            const program = await ProgramModel.findById(req.params.id);
            res.json({ success: true, message: 'Program updated', data: program });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Update failed' });
        }
    },

    async delete(req, res) {
        try {
            await ProgramModel.delete(req.params.id);
            res.json({ success: true, message: 'Program deleted' });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Delete failed' });
        }
    },

    async count(req, res) {
        try {
            const total = await ProgramModel.count();
            res.json({ success: true, data: { total } });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch count' });
        }
    }
};

module.exports = ProgramController;
