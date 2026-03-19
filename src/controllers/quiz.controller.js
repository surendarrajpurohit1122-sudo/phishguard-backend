const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const initialQuestions = [
  { question: "Biggest sign of phishing email?", options: ["Personalized greeting", "Urgent call to action", "Known sender", "Plain text"], correctIndex: 1 },
  { question: "paypa1-secure.com — what is suspicious?", options: ["Uses HTTPS", "Number 1 replacing letter l", "Has login", "Is .com"], correctIndex: 1 },
  { question: "CEO asks to wire money urgently?", options: ["Wire immediately", "Call CEO directly", "Reply to email", "Forward to accounting"], correctIndex: 1 },
  { question: "Padlock icon guarantees?", options: ["Site is safe", "Only connection encrypted", "Verified by Google", "Data safe"], correctIndex: 1 },
  { question: "SMS phishing is called?", options: ["Vishing", "Smishing", "Spear phishing", "Whaling"], correctIndex: 1 },
  { question: "Spear phishing means?", options: ["Mass email", "Targeted using your details", "Fake login", "Prize SMS"], correctIndex: 1 },
  { question: "Got password reset you didn't request?", options: ["Click to cancel", "Delete and login directly", "Reply asking who", "Forward to colleague"], correctIndex: 1 },
  { question: "Which domain is phishing PayPal?", options: ["paypal.com", "paypal.com.secure-login.net", "paypal.co.uk", "pypl.me"], correctIndex: 1 },
  { question: "Whaling targets?", options: ["Random users", "Executives and senior staff", "Whale malware", "Bulk emails"], correctIndex: 1 },
  { question: "Email asks to enable macros?", options: ["Enable it", "Never enable from unknown sender", "Enable then forward IT", "Save and scan"], correctIndex: 1 },
];

const seedQuestionsIfEmpty = async () => {
  const count = await prisma.quizQuestion.count();
  if (count === 0) {
    for (const q of initialQuestions) {
      await prisma.quizQuestion.create({
        data: {
          question: q.question,
          options: q.options,
          correctIndex: q.correctIndex
        }
      });
    }
  }
};

const getQuestions = async (req, res, next) => {
  try {
    await seedQuestionsIfEmpty();
    const questions = await prisma.quizQuestion.findMany({
        take: 10
    });
    res.json({ success: true, data: questions });
  } catch (error) {
    next(error);
  }
};

const submitQuiz = async (req, res, next) => {
  try {
    const { answers } = req.body;
    if (!answers) return res.status(400).json({ success: false, error: 'Answers required' });

    const questions = await prisma.quizQuestion.findMany({ take: 10 });
    let score = 0;

    for (let i = 0; i < answers.length && i < questions.length; i++) {
        if (questions[i] && questions[i].correctIndex === answers[i]) score++;
    }

    const percentage = Math.round((answers.length > 0 ? (score / answers.length) * 100 : 0));
    
    let badge = 'Keep Learning';
    if (percentage >= 90) badge = 'Phishing Expert';
    else if (percentage >= 70) badge = 'Phishing Defender';
    else if (percentage >= 50) badge = 'Security Aware';

    const result = await prisma.quizResult.create({
      data: {
        userId: req.user.id,
        score,
        totalQuestions: answers.length,
        percentage,
        badgeEarned: badge
      }
    });

    res.json({ success: true, data: { score, total: answers.length, percentage, badge } });
  } catch (error) {
    next(error);
  }
};

const getLeaderboard = async (req, res, next) => {
  try {
    const results = await prisma.quizResult.findMany({
      include: { user: true },
      orderBy: { percentage: 'desc' }
    });
    
    const uniqueUsersMap = new Map();
    for (const r of results) {
       if (!uniqueUsersMap.has(r.userId)) {
          uniqueUsersMap.set(r.userId, {
             name: r.user.name,
             department: r.user.department || 'Security',
             percentage: r.percentage
          });
       }
    }

    const uniqueUsers = Array.from(uniqueUsersMap.values()).slice(0, 10).map((u, index) => ({
      ...u, rank: index + 1
    }));

    res.json({ success: true, data: uniqueUsers });
  } catch (error) {
    next(error);
  }
};

module.exports = { getQuestions, submitQuiz, getLeaderboard };
