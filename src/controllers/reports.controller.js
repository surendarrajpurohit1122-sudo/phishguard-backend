const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getReports = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const fromDays = parseInt(req.query.from) || 7;
    const typeFilter = req.query.type === 'url' ? 'URL' : req.query.type === 'email' ? 'EMAIL' : undefined;

    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - fromDays);

    const whereClause = {
      userId,
      scannedAt: { gte: fromDate },
      ...(typeFilter && { type: typeFilter })
    };

    const scans = await prisma.scan.findMany({
      where: whereClause,
      include: { threats: true },
      orderBy: { scannedAt: 'desc' }
    });

    // Summary
    const totalScans = scans.length;
    const threatsBlocked = scans.filter(s => s.verdict === 'dangerous' || s.verdict === 'phishing').length;
    const emailsFlagged = scans.filter(s => s.type === 'EMAIL' && (s.verdict === 'phishing' || s.verdict === 'suspicious')).length;

    // Threats By Type
    const threatCounts = {};
    scans.forEach(s => {
      s.threats.forEach(t => {
        threatCounts[t.threatType] = (threatCounts[t.threatType] || 0) + 1;
      });
    });
    const threatsByType = Object.keys(threatCounts).map(k => ({ type: k, count: threatCounts[k] }));

    // Risk Distribution
    const riskCounts = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    scans.forEach(s => {
      if (s.riskScore >= 80) riskCounts.Critical++;
      else if (s.riskScore >= 60) riskCounts.High++;
      else if (s.riskScore >= 30) riskCounts.Medium++;
      else riskCounts.Low++;
    });
    const riskDistribution = [
      { name: "Critical", value: riskCounts.Critical, color: "hsl(0 91% 71%)" },
      { name: "High", value: riskCounts.High, color: "hsl(38 95% 59%)" },
      { name: "Medium", value: riskCounts.Medium, color: "hsl(188 86% 43%)" },
      { name: "Low", value: riskCounts.Low, color: "hsl(158 64% 52%)" }
    ];

    // Scan History
    const scanHistory = scans.map(s => ({
      date: s.scannedAt.toISOString().split('T')[0],
      type: s.type,
      target: s.inputContent,
      risk: s.riskScore,
      result: s.verdict
    }));

    res.json({
      success: true,
      data: {
        summary: [
          { label: "Total Scans", value: totalScans.toString(), color: "text-primary" },
          { label: "Threats Blocked", value: threatsBlocked.toString(), color: "text-danger" },
          { label: "Emails Flagged", value: emailsFlagged.toString(), color: "text-warning" },
          { label: "Avg Response Time", value: "112ms", color: "text-success" }
        ],
        threatsByType: threatsByType.length ? threatsByType : [{ type: "None", count: 0 }],
        riskDistribution,
        scanHistory
      }
    });

  } catch (error) {
    next(error);
  }
};

module.exports = { getReports };
