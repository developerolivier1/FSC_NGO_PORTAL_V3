const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const EventController = require('../controllers/eventController');
const { auth, editorOrAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');

router.get('/', EventController.getAll);
router.get('/count', EventController.count);
router.get('/:id', EventController.getById);
router.get('/slug/:slug', EventController.getBySlug);

router.post('/', auth, editorOrAdmin, upload.single('image'), [
    body('title').trim().notEmpty(),
    body('description').notEmpty(),
    body('date').notEmpty(),
    body('location').trim().notEmpty()
], validate, EventController.create);

router.put('/:id', auth, editorOrAdmin, upload.single('image'), EventController.update);
router.delete('/:id', auth, editorOrAdmin, EventController.delete);

router.post('/:id/register', EventController.register);

module.exports = router;
