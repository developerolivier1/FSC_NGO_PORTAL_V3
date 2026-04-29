const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const UserController = require('../controllers/userController');
const { auth, adminOnly } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');

router.get('/', auth, adminOnly, UserController.getAll);
router.get('/stats', auth, adminOnly, UserController.getStats);
router.get('/:id', auth, UserController.getById);
router.post('/', auth, adminOnly, [
    body('name').trim().notEmpty(),
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    body('role').optional().isIn(['admin', 'editor', 'user'])
], validate, UserController.create);
router.put('/:id', auth, adminOnly, UserController.update);
router.delete('/:id', auth, adminOnly, UserController.delete);
router.post('/avatar', auth, upload.single('avatar'), UserController.uploadAvatar);

module.exports = router;
