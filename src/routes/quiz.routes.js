const express = require('express');
const router = express.Router();
const { authenticateJWT } = require('../middlewares/auth');
const quizController = require('../controllers/quiz.controller');

router.get('/questions', quizController.getQuestions);
router.post('/submit', authenticateJWT, quizController.submitQuiz);
router.get('/leaderboard', quizController.getLeaderboard);

module.exports = router;
