const pool = require('../config/database');

const UserModel = {
    async findById(id) {
        const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
        return rows[0];
    },

    async findByEmail(email) {
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0];
    },

    async create(userData) {
        const { name, email, password, role = 'user', phone, address, bio } = userData;
        const [result] = await pool.query(
            'INSERT INTO users (name, email, password, role, phone, address, bio) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, email, password, role, phone, address, bio]
        );
        return result.insertId;
    },

    async update(id, userData) {
        const fields = [];
        const values = [];
        
        Object.keys(userData).forEach(key => {
            if (userData[key] !== undefined) {
                fields.push(`${key} = ?`);
                values.push(userData[key]);
            }
        });
        
        if (fields.length === 0) return false;
        
        values.push(id);
        await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
        return true;
    },

    async getAll(page = 1, limit = 10) {
        const offset = (page - 1) * limit;
        const [rows] = await pool.query(
            'SELECT id, name, email, role, avatar, is_active, created_at FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?',
            [limit, offset]
        );
        const [total] = await pool.query('SELECT COUNT(*) as count FROM users');
        return { users: rows, total: total[0].count };
    },

    async delete(id) {
        await pool.query('DELETE FROM users WHERE id = ?', [id]);
        return true;
    },

    async count() {
        const [result] = await pool.query('SELECT COUNT(*) as count FROM users');
        return result[0].count;
    }
};

module.exports = UserModel;
