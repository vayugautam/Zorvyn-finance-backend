const db = require('../db/database');

function getSummary(req, res, next) {
  try {
    const row = db.prepare(`
      SELECT 
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as totalIncome,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as totalExpenses
      FROM financial_records 
      WHERE deleted_at IS NULL
    `).get();

    const totalIncome = row.totalIncome || 0;
    const totalExpenses = row.totalExpenses || 0;
    const netBalance = totalIncome - totalExpenses;

    res.json({
      success: true,
      data: {
        totalIncome,
        totalExpenses,
        netBalance
      },
      message: 'Dashboard summary retrieved successfully'
    });
  } catch (err) {
    next(err);
  }
}

function getCategoryBreakdown(req, res, next) {
  try {
    const { type } = req.query;
    
    const conditions = ['deleted_at IS NULL'];
    const params = [];
    
    if (type === 'income' || type === 'expense') {
      conditions.push('type = ?');
      params.push(type);
    }
    
    const whereClause = `WHERE ${conditions.join(' AND ')}`;
    
    const rows = db.prepare(`
      SELECT 
        category,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as totalIncome,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as totalExpenses
      FROM financial_records 
      ${whereClause}
      GROUP BY category
      ORDER BY category ASC
    `).all(...params);

    const data = rows.map(row => ({
      category: row.category,
      totalIncome: row.totalIncome || 0,
      totalExpenses: row.totalExpenses || 0,
      net: (row.totalIncome || 0) - (row.totalExpenses || 0)
    }));

    res.json({
      success: true,
      data,
      message: 'Category breakdown retrieved successfully'
    });
  } catch (err) {
    next(err);
  }
}

function getMonthlyTrends(req, res, next) {
  try {
    const rows = db.prepare(`
      SELECT 
        strftime('%Y-%m', date) as month,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as totalIncome,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as totalExpenses
      FROM financial_records 
      WHERE deleted_at IS NULL
      GROUP BY month
      ORDER BY month ASC
    `).all();

    const data = rows.map(row => ({
      month: row.month,
      totalIncome: row.totalIncome || 0,
      totalExpenses: row.totalExpenses || 0,
      net: (row.totalIncome || 0) - (row.totalExpenses || 0)
    }));

    res.json({
      success: true,
      data,
      message: 'Monthly trends retrieved successfully'
    });
  } catch (err) {
    next(err);
  }
}

function getRecentActivity(req, res, next) {
  try {
    const rows = db.prepare(`
      SELECT id, amount, type, category, date, notes, created_at
      FROM financial_records
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT 10
    `).all();

    res.json({
      success: true,
      data: rows,
      message: 'Recent activity retrieved successfully'
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getSummary,
  getCategoryBreakdown,
  getMonthlyTrends,
  getRecentActivity
};
