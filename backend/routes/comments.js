const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const CommentController = require('../controllers/commentController');
const LikeController = require('../controllers/likeController');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.get('/content/:content_id/:content_type', CommentController.getByContent);
router.post('/', auth, [
    body('content_id').isInt(),
    body('content_type').isIn(['article', 'program', 'event']),
    body('comment').trim().notEmpty()
], validate, CommentController.create);
router.delete('/:id', auth, CommentController.delete);

router.post('/like', auth, [
    body('content_id').isInt(),
    body('content_type').isIn(['article', 'program', 'event'])
], validate, LikeController.toggle);

router.get('/like/:content_id/:content_type', auth, LikeController.check);
router.get('/my-likes', auth, LikeController.getUserLikes);

module.exports = router;
