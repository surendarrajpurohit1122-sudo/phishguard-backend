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

async function main() {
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
    console.log("Seeded 10 quiz questions.");
  } else {
    console.log("Quiz questions already exist.");
  }
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
