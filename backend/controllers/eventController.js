const EventModel = require('../models/Event');
const pool = require('../config/database');

const EventController = {
    async create(req, res) {
        try {
            const { title, description, date, location, category_id, max_participants } = req.body;
            const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            const image = req.file ? `/uploads/${req.file.filename}` : null;

            const id = await EventModel.create({
                title,
                slug,
                description,
                date,
                location,
                image,
                category_id,
                user_id: req.user.id,
                max_participants
            });

            res.status(201).json({ success: true, message: 'Event created', data: { id } });
        } catch (error) {
            console.error('Create event error:', error);
            res.status(500).json({ success: false, message: 'Failed to create event' });
        }
    },

    async getAll(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const filters = {
                status: req.query.status,
                category_id: req.query.category_id,
                search: req.query.search,
                upcoming: req.query.upcoming === 'true'
            };

            const result = await EventModel.getAll(page, limit, filters);

            res.json({
                success: true,
                data: result.events,
                pagination: {
                    page,
                    limit,
                    total: result.total,
                    pages: Math.ceil(result.total / limit)
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch events' });
        }
    },

    async getById(req, res) {
        try {
            const event = await EventModel.findById(req.params.id);
            if (!event) {
                return res.status(404).json({ success: false, message: 'Event not found' });
            }
            res.json({ success: true, data: event });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch event' });
        }
    },

    async getBySlug(req, res) {
        try {
            const event = await EventModel.findBySlug(req.params.slug);
            if (!event) {
                return res.status(404).json({ success: false, message: 'Event not found' });
            }
            res.json({ success: true, data: event });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch event' });
        }
    },

    async update(req, res) {
        try {
            const { title, description, date, location, category_id, max_participants, status } = req.body;
            const slug = title ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : undefined;
            const image = req.file ? `/uploads/${req.file.filename}` : req.body.existing_image;

            await EventModel.update(req.params.id, {
                title,
                slug,
                description,
                date,
                location,
                image,
                category_id,
                max_participants,
                status
            });

            const event = await EventModel.findById(req.params.id);
            res.json({ success: true, message: 'Event updated', data: event });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Update failed' });
        }
    },

    async delete(req, res) {
        try {
            await EventModel.delete(req.params.id);
            res.json({ success: true, message: 'Event deleted' });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Delete failed' });
        }
    },

    async register(req, res) {
        try {
            const eventId = req.params.id;
            const { participant_name, participant_email, participant_phone } = req.body;
            const userId = req.user ? req.user.id : null;

            const event = await EventModel.findById(eventId);
            if (!event) {
                return res.status(404).json({ success: false, message: 'Event not found' });
            }

            if (event.max_participants && event.current_participants >= event.max_participants) {
                return res.status(400).json({ success: false, message: 'Event is full' });
            }

            await pool.query(
                'INSERT INTO event_participants (event_id, user_id, participant_name, participant_email, participant_phone) VALUES (?, ?, ?, ?, ?)',
                [eventId, userId, participant_name, participant_email, participant_phone]
            );

            await EventModel.updateParticipants(eventId);

            res.status(201).json({ success: true, message: 'Registered successfully' });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Registration failed' });
        }
    },

    async count(req, res) {
        try {
            const total = await EventModel.count();
            res.json({ success: true, data: { total } });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch count' });
        }
    }
};

module.exports = EventController;
