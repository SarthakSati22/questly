const express = require('express');
const router = express.Router();
const { createQuiz, addQuestion, getQuiz } = require('../controllers/quizController');
const { authenticate } = require('../middleware/auth');

router.post('/', authenticate, createQuiz);
router.post('/:quizId/questions', authenticate, addQuestion);
router.get('/:id', authenticate, getQuiz);

module.exports = router;
