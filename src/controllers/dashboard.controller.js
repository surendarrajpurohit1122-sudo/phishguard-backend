const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const stats = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const today = new Date();
    today.setHours(0,0,0,0);
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 7);

    const [totalScansToday, threatsDetected, emailsAnalyzed, quizResults] = await Promise.all([
      prisma.scan.count({ where: { userId, scannedAt: { gte: today } } }),
      prisma.threat.count({ where: { scan: { userId }, detectedAt: { gte: today } } }),
      prisma.scan.count({ where: { userId, type: 'EMAIL', scannedAt: { gte: today } } }),
      prisma.quizResult.aggregate({ _avg: { percentage: true }, where: { userId } })
    ]);

    const scansLast7Days = await prisma.scan.findMany({
      where: { userId, scannedAt: { gte: sevenDaysAgo } },
      select: { scannedAt: true, threats: true }
    });

    const trendMap = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const name = d.toLocaleDateString('en-US', { weekday: 'short' });
      trendMap[name] = { name, scans: 0, threats: 0 };
    }

    scansLast7Days.forEach(s => {
      const name = s.scannedAt.toLocaleDateString('en-US', { weekday: 'short' });
      if (trendMap[name]) {
        trendMap[name].scans++;
        trendMap[name].threats += s.threats.length;
      }
    });

    const trend = Object.values(trendMap).reverse();

    res.json({
      success: true,
      data: {
        totalScansToday,
        threatsDetected,
        emailsAnalyzed,
        avgQuizScore: Math.round(quizResults._avg.percentage || 0),
        trend
      }
    });

  } catch (error) {
    next(error);
  }
};

const recentThreats = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const threats = await prisma.threat.findMany({
      where: { scan: { userId } },
      orderBy: { detectedAt: 'desc' },
      take: 10,
      include: { scan: true }
    });

    const data = threats.map(t => ({
      type: t.threatType,
      source: t.scan.inputContent,
      severity: t.severity,
      detectedAt: t.detectedAt,
      status: "Logged"
    }));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

module.exports = { stats, recentThreats };
