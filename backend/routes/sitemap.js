const express = require('express');
const router = express.Router();
const pool = require('../config/database');

router.get('/sitemap.xml', async (req, res) => {
    try {
        const baseUrl = process.env.FRONTEND_URL || 'https://fscngo.org';
        
        const [articles] = await pool.query(
            "SELECT slug, updated_at FROM articles WHERE status = 'published'"
        );
        const [programs] = await pool.query(
            "SELECT slug, updated_at FROM programs WHERE status = 'published'"
        );
        const [events] = await pool.query(
            "SELECT slug, date as event_date FROM events WHERE status = 'published' AND date >= CURDATE()"
        );
        
        let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
        <loc>${baseUrl}</loc>
        <changefreq>daily</changefreq>
        <priority>1.0</priority>
    </url>
    <url>
        <loc>${baseUrl}/about</loc>
        <changefreq>weekly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc>${baseUrl}/programs</loc>
        <changefreq>daily</changefreq>
        <priority>0.9</priority>
    </url>
    <url>
        <loc>${baseUrl}/events</loc>
        <changefreq>daily</changefreq>
        <priority>0.9</priority>
    </url>
    <url>
        <loc>${baseUrl}/articles</loc>
        <changefreq>daily</changefreq>
        <priority>0.9</priority>
    </url>
    <url>
        <loc>${baseUrl}/donate</loc>
        <changefreq>weekly</changefreq>
        <priority>0.9</priority>
    </url>
    <url>
        <loc>${baseUrl}/contact</loc>
        <changefreq>monthly</changefreq>
        <priority>0.5</priority>
    </url>
`;
        
        articles.forEach(article => {
            sitemap += `    <url>
        <loc>${baseUrl}/article/${article.slug}</loc>
        <lastmod>${new Date(article.updated_at).toISOString()}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.7</priority>
    </url>
`;
        });
        
        programs.forEach(program => {
            sitemap += `    <url>
        <loc>${baseUrl}/program/${program.slug}</loc>
        <lastmod>${new Date(program.updated_at).toISOString()}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.7</priority>
    </url>
`;
        });
        
        events.forEach(event => {
            sitemap += `    <url>
        <loc>${baseUrl}/event/${event.slug}</loc>
        <lastmod>${new Date(event.event_date).toISOString()}</lastmod>
        <changefreq>daily</changefreq>
        <priority>0.6</priority>
    </url>
`;
        });
        
        sitemap += '</urlset>';
        
        res.type('application/xml').send(sitemap);
    } catch (error) {
        console.error('Sitemap error:', error);
        res.status(500).send('Error generating sitemap');
    }
});

router.get('/robots.txt', (req, res) => {
    const baseUrl = process.env.FRONTEND_URL || 'https://fscngo.org';
    
    res.type('text/plain').send(`User-agent: *
Allow: /
Allow: /articles
Allow: /programs
Allow: /events

Sitemap: ${baseUrl}/sitemap.xml`);
});

router.get('/service-worker.js', (req, res) => {
    res.status(404).send('Not found');
});

router.get('/manifest.json', (req, res) => {
    const baseUrl = process.env.FRONTEND_URL || 'https://fscngo.org';
    
    res.json({
        name: 'FSC NGO Portal',
        short_name: 'FSC NGO',
        description: 'FSC NGO Portal - Empowering Communities',
        start_url: '/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#2ecc71',
        icons: [
            {
                src: '/icon-192.png',
                sizes: '192x192',
                type: 'image/png'
            },
            {
                src: '/icon-512.png',
                sizes: '512x512',
                type: 'image/png'
            }
        ]
    });
});

module.exports = router;