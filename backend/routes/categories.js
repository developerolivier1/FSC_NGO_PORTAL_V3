const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const CategoryController = require('../controllers/categoryController');
const { auth, editorOrAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.get('/', CategoryController.getAll);
router.get('/:id', CategoryController.getById);

router.post('/', auth, editorOrAdmin, [
    body('name').trim().notEmpty()
], validate, CategoryController.create);

router.put('/:id', auth, editorOrAdmin, CategoryController.update);
router.delete('/:id', auth, editorOrAdmin, CategoryController.delete);

module.exports = router;
