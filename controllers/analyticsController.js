import Inspection from '../models/Inspection.js';
import Vehicle from '../models/Vehicle.js';

export const getAnalyticsSummary = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // 1. Total Active Cars
    const totalActiveCars = await Vehicle.countDocuments({ status: 'active' });

    // 2. Total Inspections Today
    const totalInspectionsToday = await Inspection.countDocuments({
      createdAt: { $gte: today },
    });

    // 3 & 4. Damages Caught This Month & Money Saved
    const monthInspections = await Inspection.find({
      createdAt: { $gte: firstDayOfMonth },
    });

    let damagesCaughtThisMonth = 0;
    let moneySaved = 0;

    monthInspections.forEach((insp) => {
      if (insp.damagesDetected && insp.damagesDetected.length > 0) {
        damagesCaughtThisMonth++;
        moneySaved += insp.estimatedTotalCost || 0;
      }
    });

    // 5. Chart Data: Inspections per Day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const chartDataRaw = await Inspection.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          inspections: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Fill in missing days with 0
    const chartData = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const found = chartDataRaw.find((item) => item._id === dateStr);
      chartData.push({
        date: dateStr,
        inspections: found ? found.inspections : 0,
      });
    }

    // 6. Recent Handover Feed
    const recentFeed = await Inspection.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('vehicleId', 'plateNumber model');

    res.status(200).json({
      success: true,
      data: {
        totalActiveCars,
        totalInspectionsToday,
        damagesCaughtThisMonth,
        moneySaved,
        chartData,
        recentFeed,
      },
    });
  } catch (error) {
    console.error('[Analytics Error]', error);
    res.status(500).json({ success: false, message: 'Server Error fetching analytics' });
  }
};
