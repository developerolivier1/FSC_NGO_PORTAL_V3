const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const ProgramController = require('../controllers/programController');
const { auth, editorOrAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');

router.get('/', ProgramController.getAll);
router.get('/count', ProgramController.count);
router.get('/:id', ProgramController.getById);
router.get('/slug/:slug', ProgramController.getBySlug);

router.post('/', auth, editorOrAdmin, upload.single('image'), [
    body('title').trim().notEmpty(),
    body('description').notEmpty(),
    body('status').optional().isIn(['active', 'completed', 'paused'])
], validate, ProgramController.create);

router.put('/:id', auth, editorOrAdmin, upload.single('image'), ProgramController.update);
router.delete('/:id', auth, editorOrAdmin, ProgramController.delete);

module.exports = router;
