const { Game, Quiz, Question, Answer, User, sequelize } = require('../models');
const { v4: uuidv4 } = require('uuid');

function generateJoinCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

module.exports = function (io) {
  const games = {}; // in-memory quick map: joinCode -> socket room id (persist in DB too)

  io.on('connection', (socket) => {
    console.log('socket connected', socket.id);

    // host creates a new game
    socket.on('create_game', async ({ quizId, hostId }, cb) => {
      const joinCode = generateJoinCode();
      const game = await Game.create({ quizId, hostId, joinCode, status: 'lobby', playersState: {} });
      games[joinCode] = game.id;
      socket.join(joinCode);
      socket.emit('game_created', { gameId: game.id, joinCode });
      cb && cb({ success: true, joinCode });
    });

    // player joins
    socket.on('join_game', async ({ joinCode, name, playerId }, cb) => {
      const game = await Game.findOne({ where: { joinCode } });
      if (!game) return cb && cb({ success: false, error: 'Game not found' });
      socket.join(joinCode);
      // update playersState
      const ps = game.playersState || {};
      ps[playerId || socket.id] = { name: name || `Player-${socket.id.substring(0,4)}`, score: 0, answered: false };
      game.playersState = ps;
      await game.save();
      io.to(joinCode).emit('player_list', game.playersState);
      cb && cb({ success: true, gameId: game.id });
    });

    // host starts the game
    socket.on('start_game', async ({ joinCode }, cb) => {
      const game = await Game.findOne({ where: { joinCode } });
      if (!game) return cb && cb({ success: false, error: 'Game not found' });
      const quiz = await Quiz.findByPk(game.quizId, { include: [Question] });
      game.status = 'running';
      game.currentQuestionIndex = 0;
      await game.save();
      io.to(joinCode).emit('game_started', { quiz: { id: quiz.id, title: quiz.title }, totalQuestions: quiz.Questions.length });
      // send first question
      const q = quiz.Questions[game.currentQuestionIndex];
      io.to(joinCode).emit('question', { id: q.id, text: q.text, choices: q.choices, timeLimitSec: q.timeLimitSec, index: 0 });
      cb && cb({ success: true });
    });

    // player answers
    socket.on('submit_answer', async ({ joinCode, gameId, questionId, userId, selectedIndex, timeMs }, cb) => {
      const game = await Game.findByPk(gameId);
      if (!game) return cb && cb({ success: false, error: 'Game not found' });
      const question = await Question.findByPk(questionId);
      if (!question) return cb && cb({ success: false, error: 'Question not found' });

      const correct = (selectedIndex === question.correctIndex);
      // save answer record
      await Answer.create({ gameId, questionId, userId, selectedIndex, correct, timeMs });

      // update player score
      const ps = game.playersState || {};
      const pid = userId || socket.id;
      if (!ps[pid]) ps[pid] = { name: pid, score: 0, answered: true };
      if (correct) {
        // points formula: base + speed bonus (example)
        const base = 1000;
        const speedBonus = Math.max(0, Math.floor((question.timeLimitSec * 1000 - timeMs) / 100)); // example
        ps[pid].score += base + speedBonus;
      } else {
        ps[pid].answered = true;
      }
      game.playersState = ps;
      await game.save();

      io.to(joinCode).emit('player_list', game.playersState);
      cb && cb({ success: true, correct });
    });

    // host moves to next question
    socket.on('next_question', async ({ joinCode }, cb) => {
      const game = await Game.findOne({ where: { joinCode } });
      if (!game) return cb && cb({ success: false });
      const quiz = await Quiz.findByPk(game.quizId, { include: [Question] });
      game.currentQuestionIndex += 1;
      if (game.currentQuestionIndex >= quiz.Questions.length) {
        game.status = 'finished';
        await game.save();
        io.to(joinCode).emit('game_finished', { leaderboard: game.playersState });
        return cb && cb({ finished: true });
      }
      await game.save();
      const q = quiz.Questions[game.currentQuestionIndex];
      // reset answered flags
      const ps = game.playersState || {};
      Object.keys(ps).forEach(k => ps[k].answered = false);
      game.playersState = ps;
      await game.save();
      io.to(joinCode).emit('question', { id: q.id, text: q.text, choices: q.choices, timeLimitSec: q.timeLimitSec, index: game.currentQuestionIndex });
      io.to(joinCode).emit('player_list', game.playersState);
      cb && cb({ success: true });
    });

    socket.on('disconnect', () => {
      console.log('socket disconnect', socket.id);
      // optional: notify rooms
    });
  });
};
