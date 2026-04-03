const db = require('../db/database');

function getAllRecords(req, res, next) {
  try {
    const { type, category, from, to, page = 1, limit = 10 } = req.query;

    const conditions = ['deleted_at IS NULL'];
    const params = [];

    if (type) {
      conditions.push('type = ?');
      params.push(type);
    }
    if (category) {
      conditions.push('category = ?');
      params.push(category);
    }
    if (from) {
      conditions.push('date >= ?');
      params.push(from);
    }
    if (to) {
      conditions.push('date <= ?');
      params.push(to);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    
    // Total count
    const countSql = `SELECT COUNT(*) as total FROM financial_records ${whereClause}`;
    const totalRow = db.prepare(countSql).get(...params);
    const total = totalRow.total;

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const offset = (pageNum - 1) * limitNum;
    
    const recordsSql = `SELECT * FROM financial_records ${whereClause} ORDER BY date DESC, id DESC LIMIT ? OFFSET ?`;
    const records = db.prepare(recordsSql).all(...params, limitNum, offset);
    
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: {
        records,
        total,
        page: pageNum,
        totalPages
      },
      message: 'Records retrieved successfully'
    });
  } catch (err) {
    next(err);
  }
}

function getRecordById(req, res, next) {
  try {
    const { id } = req.params;
    
    const record = db.prepare('SELECT * FROM financial_records WHERE id = ? AND deleted_at IS NULL').get(id);

    if (!record) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Record not found'
      });
    }

    res.json({
      success: true,
      data: record,
      message: 'Record retrieved successfully'
    });
  } catch (err) {
    next(err);
  }
}

function createRecord(req, res, next) {
  try {
    const { amount, type, category, date, notes } = req.body;

    if (amount === undefined || typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({ success: false, data: null, message: 'Valid positive amount is required' });
    }
    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ success: false, data: null, message: 'Type must be income or expense' });
    }
    if (!category || typeof category !== 'string' || category.trim() === '') {
      return res.status(400).json({ success: false, data: null, message: 'Category is required' });
    }
    if (!date || isNaN(new Date(date).getTime())) {
      return res.status(400).json({ success: false, data: null, message: 'Valid date is required' });
    }

    const created_by = req.user.id;
    const insert = db.prepare(`
      INSERT INTO financial_records (amount, type, category, date, notes, created_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const result = insert.run(amount, type, category, date, notes, created_by);
    const newRecord = db.prepare('SELECT * FROM financial_records WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      data: newRecord,
      message: 'Record created successfully'
    });
  } catch (err) {
    next(err);
  }
}

function updateRecord(req, res, next) {
  try {
    const { id } = req.params;
    const { amount, type, category, date, notes } = req.body;

    const existing = db.prepare('SELECT * FROM financial_records WHERE id = ? AND deleted_at IS NULL').get(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Record not found or already deleted'
      });
    }

    const fieldsToUpdate = [];
    const params = [];
    
    if (amount !== undefined) {
      if (typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({ success: false, data: null, message: 'Valid positive amount is required' });
      }
      fieldsToUpdate.push('amount = ?');
      params.push(amount);
    }
    if (type !== undefined) {
      if (!['income', 'expense'].includes(type)) {
        return res.status(400).json({ success: false, data: null, message: 'Type must be income or expense' });
      }
      fieldsToUpdate.push('type = ?');
      params.push(type);
    }
    if (category !== undefined) {
      if (typeof category !== 'string' || category.trim() === '') {
         return res.status(400).json({ success: false, data: null, message: 'Category is required' });
      }
      fieldsToUpdate.push('category = ?');
      params.push(category);
    }
    if (date !== undefined) {
      if (isNaN(new Date(date).getTime())) {
         return res.status(400).json({ success: false, data: null, message: 'Valid date is required' });
      }
      fieldsToUpdate.push('date = ?');
      params.push(date);
    }
    if (notes !== undefined) {
      fieldsToUpdate.push('notes = ?');
      params.push(notes);
    }

    if (fieldsToUpdate.length === 0) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'No fields provided to update'
      });
    }

    params.push(id);
    const sql = `UPDATE financial_records SET ${fieldsToUpdate.join(', ')} WHERE id = ?`;
    db.prepare(sql).run(...params);

    const updatedRecord = db.prepare('SELECT * FROM financial_records WHERE id = ?').get(id);

    res.json({
      success: true,
      data: updatedRecord,
      message: 'Record updated successfully'
    });
  } catch (err) {
    next(err);
  }
}

function deleteRecord(req, res, next) {
  try {
    const { id } = req.params;

    const existing = db.prepare('SELECT id FROM financial_records WHERE id = ? AND deleted_at IS NULL').get(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Record not found or already deleted'
      });
    }

    db.prepare("UPDATE financial_records SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?").run(id);

    res.json({
      success: true,
      data: null,
      message: 'Record deleted successfully'
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord
};
