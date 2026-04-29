const express = require('express');
const router = express.Router();
const PublicController = require('../controllers/publicController');

router.get('/home', PublicController.getHome);
router.get('/search', PublicController.search);
router.get('/settings', PublicController.getSettings);
router.post('/contact', PublicController.contact);

module.exports = router;
