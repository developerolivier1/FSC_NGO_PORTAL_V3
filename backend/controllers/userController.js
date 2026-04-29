const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const UserModel = require('../models/User');

const UserController = {
    async getAll(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            
            const result = await UserModel.getAll(page, limit);
            
            res.json({
                success: true,
                data: result.users,
                pagination: {
                    page,
                    limit,
                    total: result.total,
                    pages: Math.ceil(result.total / limit)
                }
            });
        } catch (error) {
            console.error('User getAll error:', error);
            res.status(500).json({ success: false, message: 'Failed to fetch users', error: error.message });
        }
    },

    async getById(req, res) {
        try {
            const user = await UserModel.findById(req.params.id);
            if (!user) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }
            delete user.password;
            res.json({ success: true, data: user });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch user' });
        }
    },

    async create(req, res) {
        try {
            const { name, email, password, role, phone, address } = req.body;

            const existingUser = await UserModel.findByEmail(email);
            if (existingUser) {
                return res.status(400).json({ success: false, message: 'Email already exists' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const userId = await UserModel.create({
                name,
                email,
                password: hashedPassword,
                role: role || 'user',
                phone,
                address
            });

            res.status(201).json({
                success: true,
                message: 'User created successfully',
                data: { id: userId }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to create user' });
        }
    },

    async update(req, res) {
        try {
            const { name, email, role, phone, address, is_active } = req.body;
            
            await UserModel.update(req.params.id, { name, email, role, phone, address, is_active });
            
            const user = await UserModel.findById(req.params.id);
            delete user.password;
            
            res.json({ success: true, message: 'User updated', data: user });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Update failed' });
        }
    },

    async delete(req, res) {
        try {
            await UserModel.delete(req.params.id);
            res.json({ success: true, message: 'User deleted' });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Delete failed' });
        }
    },

    async getStats(req, res) {
        try {
            const [totalUsers] = await pool.query('SELECT COUNT(*) as count FROM users');
            const [totalAdmins] = await pool.query('SELECT COUNT(*) as count FROM users WHERE role = "admin"');
            const [totalEditors] = await pool.query('SELECT COUNT(*) as count FROM users WHERE role = "editor"');
            const [totalRegularUsers] = await pool.query('SELECT COUNT(*) as count FROM users WHERE role = "user"');

            const [recentUsers] = await pool.query(
                'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 5'
            );

            res.json({
                success: true,
                data: {
                    total: totalUsers[0].count,
                    admins: totalAdmins[0].count,
                    editors: totalEditors[0].count,
                    regularUsers: totalRegularUsers[0].count,
                    recentUsers
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch stats' });
        }
    },

    async uploadAvatar(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({ success: false, message: 'No file uploaded' });
            }

            const avatarUrl = `/uploads/${req.file.filename}`;
            await UserModel.update(req.user.id, { avatar: avatarUrl });

            res.json({ 
                success: true, 
                message: 'Avatar updated',
                data: { avatar: avatarUrl }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Upload failed' });
        }
    }
};

module.exports = UserController;
