const pool = require('../config/database');
const crypto = require('crypto');

const ContentService = {
    async searchContent(query, type = null) {
        let sql = `
            SELECT id, 'article' as type, title, description as content, created_at 
            FROM articles WHERE status = 'published'
            UNION
            SELECT id, 'program' as type, title, description as content, created_at 
            FROM programs WHERE status = 'published'
            UNION
            SELECT id, 'event' as type, title, description as content, created_at 
            FROM events WHERE status = 'published'
        `;
        
        if (query) {
            sql += ` HAVING title LIKE ? OR content LIKE ?`;
        }
        
        const params = query ? [`%${query}%`, `%${query}%`] : [];
        const [results] = await pool.query(sql, params);
        
        return results;
    },

    async createVersion(contentType, contentId, userId, title, content) {
        const [existing] = await pool.query(
            'SELECT MAX(version_number) as maxVersion FROM content_versions WHERE content_type = ? AND content_id = ?',
            [contentType, contentId]
        );
        
        const versionNumber = (existing[0]?.maxVersion || 0) + 1;
        
        await pool.query(
            `INSERT INTO content_versions (content_type, content_id, version_number, title, content, created_by)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [contentType, contentId, versionNumber, title, content, userId]
        );
        
        return versionNumber;
    },

    async getVersions(contentType, contentId) {
        const [versions] = await pool.query(
            `SELECT v.*, u.name as author_name 
             FROM content_versions v 
             LEFT JOIN users u ON v.created_by = u.id 
             WHERE v.content_type = ? AND v.content_id = ?
             ORDER BY v.version_number DESC`,
            [contentType, contentId]
        );
        
        return versions;
    },

    async scheduleContent(contentType, contentId, publishAt, unpublishAt = null) {
        const tableMap = {
            article: 'articles',
            program: 'programs',
            event: 'events'
        };
        
        const table = tableMap[contentType];
        if (!table) return null;
        
        await pool.query(
            `UPDATE ${table} SET scheduled_publish_at = ?, scheduled_unpublish_at = ? WHERE id = ?`,
            [publishAt, unpublishAt, contentId]
        );
        
        return true;
    },

    async autoSaveDraft(contentType, contentId, userId, draftData) {
        await pool.query(
            `INSERT INTO content_drafts (content_type, content_id, user_id, draft_data)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE draft_data = ?, auto_saved_at = NOW()`,
            [contentType, contentId, userId, JSON.stringify(draftData), JSON.stringify(draftData)]
        );
        
        return true;
    },

    async getDraft(contentType, contentId, userId) {
        const [draft] = await pool.query(
            'SELECT draft_data, auto_saved_at FROM content_drafts WHERE content_type = ? AND content_id = ? AND user_id = ?',
            [contentType, contentId, userId]
        );
        
        return draft[0];
    },
    
    registerForEvent(eventId, userId = null, guestData = {}) {
        return new Promise(async (resolve, reject) => {
            try {
                const [event] = await pool.query('SELECT * FROM events WHERE id = ?', [eventId]);
                if (!event[0]) {
                    reject(new Error('Event not found'));
                    return;
                }
                
                const capacity = event[0].capacity || 0;
                let status = 'registered';
                
                if (capacity > 0) {
                    const [registered] = await pool.query(
                        'SELECT COUNT(*) as count FROM event_registrations WHERE event_id = ? AND status IN ("registered", "waitlist")',
                        [eventId]
                    );
                    
                    if (registered[0].count >= capacity) {
                        if (event[0].allow_waitlist) {
                            status = 'waitlist';
                        } else {
                            reject(new Error('Event is full'));
                            return;
                        }
                    }
                }
                
                const [result] = await pool.query(
                    `INSERT INTO event_registrations (event_id, user_id, guest_name, guest_email, guest_phone, status)
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [eventId, userId, guestData.name, guestData.email, guestData.phone, status]
                );
                
                resolve({ id: result.insertId, status });
            } catch (error) {
                reject(error);
            }
        });
    },

    cancelEventRegistration(registrationId, userId) {
        return new Promise(async (resolve, reject) => {
            try {
                await pool.query(
                    'UPDATE event_registrations SET status = "cancelled" WHERE id = ? AND (user_id = ? OR guest_email = ?)',
                    [registrationId, userId, userId]
                );
                
                resolve(true);
            } catch (error) {
                reject(error);
            }
        });
    },

    getEventRegistrations(eventId) {
        return new Promise(async (resolve, reject) => {
            try {
                const [registrations] = await pool.query(
                    `SELECT r.*, u.name as user_name, u.email as user_email
                     FROM event_registrations r
                     LEFT JOIN users u ON r.user_id = u.id
                     WHERE r.event_id = ?
                     ORDER BY r.registered_at DESC`,
                    [eventId]
                );
                
                const [stats] = await pool.query(
                    `SELECT 
                        COUNT(*) as total,
                        SUM(CASE WHEN status = 'registered' THEN 1 ELSE 0 END) as registered,
                        SUM(CASE WHEN status = 'waitlist' THEN 1 ELSE 0 END) as waitlist,
                        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled
                    FROM event_registrations WHERE event_id = ?`,
                    [eventId]
                );
                
                resolve({ registrations, stats: stats[0] });
            } catch (error) {
                reject(error);
            }
        });
    },

    async generateSlug(title) {
        let slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        const [existing] = await pool.query('SELECT id FROM categories WHERE slug = ?', [slug]);
        
        if (existing.length > 0) {
            slug = `${slug}-${Date.now()}`;
        }
        
        return slug;
    }
};

module.exports = ContentService;