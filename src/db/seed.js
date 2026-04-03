require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./database');

function seed() {
  console.log('Running schema...');
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');

  db.exec(schema);

  console.log('Seeding data...');

  // Clear existing data
  db.exec('DELETE FROM financial_records');
  db.exec('DELETE FROM users');

  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, role)
    VALUES (?, ?, ?, ?)
  `);

  const insertRecord = db.prepare(`
    INSERT INTO financial_records (amount, type, category, date, notes, created_by)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const seedTransaction = db.transaction(() => {
    // Hash passwords
    const adminHash = bcrypt.hashSync('Admin@123', 10);
    const analystHash = bcrypt.hashSync('Analyst@123', 10);
    const viewerHash = bcrypt.hashSync('Viewer@123', 10);

    // Insert Users
    const adminRes = insertUser.run('Admin User', 'admin@finance.com', adminHash, 'admin');
    insertUser.run('Analyst User', 'analyst@finance.com', analystHash, 'analyst');
    insertUser.run('Viewer User', 'viewer@finance.com', viewerHash, 'viewer');

    const adminId = adminRes.lastInsertRowid;

    // Insert Financial Records
    const records = [
      { amount: 5000.00, type: 'income', category: 'Salary', date: '2026-01-05', notes: 'January Salary' },
      { amount: 1200.00, type: 'expense', category: 'Rent', date: '2026-01-01', notes: 'January Rent' },
      { amount: 350.00, type: 'expense', category: 'Food', date: '2026-01-15', notes: 'Groceries' },
      { amount: 150.00, type: 'expense', category: 'Utilities', date: '2026-01-20', notes: 'Electric Bill' },
      { amount: 800.00, type: 'income', category: 'Freelance', date: '2026-01-25', notes: 'Web Design Project' },
      { amount: 60.00, type: 'expense', category: 'Transport', date: '2026-01-28', notes: 'Gas' },

      { amount: 5000.00, type: 'income', category: 'Salary', date: '2026-02-05', notes: 'February Salary' },
      { amount: 1200.00, type: 'expense', category: 'Rent', date: '2026-02-01', notes: 'February Rent' },
      { amount: 400.00, type: 'expense', category: 'Food', date: '2026-02-12', notes: 'Groceries and Dining' },
      { amount: 140.00, type: 'expense', category: 'Utilities', date: '2026-02-18', notes: 'Water and Electric' },
      { amount: 55.00, type: 'expense', category: 'Transport', date: '2026-02-22', notes: 'Gas' },

      { amount: 5000.00, type: 'income', category: 'Salary', date: '2026-03-05', notes: 'March Salary' },
      { amount: 1200.00, type: 'expense', category: 'Rent', date: '2026-03-01', notes: 'March Rent' },
      { amount: 1100.00, type: 'income', category: 'Freelance', date: '2026-03-10', notes: 'App Development' },
      { amount: 380.00, type: 'expense', category: 'Food', date: '2026-03-16', notes: 'Groceries' },
    ];

    for (const rec of records) {
      insertRecord.run(rec.amount, rec.type, rec.category, rec.date, rec.notes, adminId);
    }
  });

  seedTransaction();

  console.log('Database seeded successfully');
}

seed();
