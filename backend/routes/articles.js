const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const ArticleController = require('../controllers/articleController');
const { auth, editorOrAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');

router.get('/', ArticleController.getAll);
router.get('/stats', auth, editorOrAdmin, ArticleController.getStats);
router.get('/:id', ArticleController.getById);
router.get('/slug/:slug', ArticleController.getBySlug);

router.post('/', auth, editorOrAdmin, upload.single('image'), [
    body('title').trim().notEmpty(),
    body('content').notEmpty(),
    body('status').optional().isIn(['draft', 'published', 'archived'])
], validate, ArticleController.create);

router.put('/:id', auth, editorOrAdmin, upload.single('image'), ArticleController.update);
router.delete('/:id', auth, editorOrAdmin, ArticleController.delete);

module.exports = router;
