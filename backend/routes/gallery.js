const express = require('express');
const router = express.Router();
const GalleryController = require('../controllers/galleryController');
const { auth, editorOrAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', GalleryController.getAll);
router.get('/:id', GalleryController.getById);

router.post('/', auth, editorOrAdmin, upload.single('image'), GalleryController.create);
router.delete('/:id', auth, editorOrAdmin, GalleryController.delete);

module.exports = router;
