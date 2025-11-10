const { Quiz, Question } = require('../models');

// create quiz
async function createQuiz(req, res) {
  const { title, description, isPublic } = req.body;
  const ownerId = req.userId;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const quiz = await Quiz.create({ title, description, isPublic, ownerId });
  res.json(quiz);
}

// add question
async function addQuestion(req, res) {
  const { quizId } = req.params;
  const { text, choices, correctIndex, timeLimitSec } = req.body;
  const q = await Question.create({ quizId, text, choices, correctIndex, timeLimitSec });
  res.json(q);
}

async function getQuiz(req, res) {
  const { id } = req.params;
  const quiz = await Quiz.findByPk(id, { include: [Question] });
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
  res.json(quiz);
}

module.exports = { createQuiz, addQuestion, getQuiz };
