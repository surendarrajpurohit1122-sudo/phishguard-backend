const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const suspiciousKeywords = ['verify', 'login', 'secure', 'update', 'account', 'confirm', 'suspend', 'urgent', 'click', 'free', 'winner'];
const highRiskTLDs = ['.ru', '.xyz', '.biz', '.cc'];
const urgentRegex = /within \d+ hours|immediately|urgent|suspend|action required/i;
const brands = ['paypal', 'google', 'microsoft', 'amazon', 'apple', 'netflix', 'bank', 'hdfc', 'sbi'];
const genericGreetingRegex = /dear customer|dear user|dear employee/i;

const scanUrl = async (req, res, next) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ success: false, error: 'URL is required', code: 400 });

    let riskScore = 0;
    const threats = [];
    const urlLower = url.toLowerCase();

    // Check SSL
    if (urlLower.startsWith('http://')) {
      riskScore += 30;
      threats.push({ threatType: 'SSL Missing', severity: 'High', description: 'Connection is not encrypted (HTTP)' });
    }

    // Check Keywords
    let keywordHits = 0;
    for (const kw of suspiciousKeywords) {
      if (urlLower.includes(kw)) {
        keywordHits++;
        if (keywordHits <= 5) riskScore += 5; 
      }
    }
    if (keywordHits > 0) {
      threats.push({ threatType: 'Suspicious Keywords', severity: 'Medium', description: `Found ${keywordHits} phishing keywords in URL` });
    }

    // Check Domain TLD
    for (const tld of highRiskTLDs) {
      if (urlLower.includes(tld)) {
        riskScore += 20;
        threats.push({ threatType: 'High-Risk TLD', severity: 'Medium', description: `Domain uses a frequently abused TLD (${tld})` });
        break;
      }
    }

    riskScore = Math.min(Math.max(riskScore, 0), 100);

    let verdict = 'safe';
    if (riskScore >= 70) verdict = 'dangerous';
    else if (riskScore >= 30) verdict = 'suspicious';

    // Save scan to DB
    const scan = await prisma.scan.create({
      data: {
        userId: req.user.id,
        type: 'URL',
        inputContent: url,
        riskScore,
        verdict,
        threatDetails: { redirects: [url] },
        threats: {
          create: threats.map(t => ({
            threatType: t.threatType,
            severity: t.severity,
            description: t.description
          }))
        }
      },
      include: {
        threats: true
      }
    });

    res.json({ success: true, data: { riskScore, verdict, threats: scan.threats, details: { redirects: [url] } } });
  } catch (error) {
    next(error);
  }
};

const scanEmail = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ success: false, error: 'Email content is required', code: 400 });

    let phishingProbability = 0;
    const redFlags = [];

    // Analyze text
    if (urgentRegex.test(content)) {
      phishingProbability += 25;
      redFlags.push('Urgent language detected ("within X hours", "immediately", etc.)');
    }

    let brandHit = false;
    for (const brand of brands) {
      if (content.toLowerCase().includes(brand)) {
         brandHit = true;
         break;
      }
    }
    if (brandHit) {
      phishingProbability += 30;
      redFlags.push('Potential brand impersonation detected');
    }

    if (genericGreetingRegex.test(content)) {
      phishingProbability += 15;
      redFlags.push('Generic greeting used instead of personalized name');
    }

    if (content.includes('http://') || content.includes('https://')) {
      phishingProbability += 20;
      redFlags.push('Email contains embedded links that may be suspicious');
    }

    phishingProbability = Math.min(phishingProbability, 98);

    let recommendation = phishingProbability > 50 ? "Do not interact. Report and delete." : "Appears mostly safe, but remain cautious.";

    const scan = await prisma.scan.create({
      data: {
        userId: req.user.id,
        type: 'EMAIL',
        inputContent: content,
        riskScore: phishingProbability,
        verdict: phishingProbability > 50 ? 'phishing' : 'safe',
      }
    });

    res.json({ success: true, data: { phishingProbability, redFlags, recommendation } });
  } catch (error) {
    next(error);
  }
};

module.exports = { scanUrl, scanEmail };
