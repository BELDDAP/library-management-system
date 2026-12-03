const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'db.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname))); // Serve index.html

// --- Database Helpers ---
function getDB() {
    if (!fs.existsSync(DB_FILE)) {
        const initialData = {
            books: [
                { code: 'BK-001', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Fiction', isbn: '9780743273565', available: 3 },
                { code: 'BK-002', title: '1984', author: 'George Orwell', category: 'Dystopian', isbn: '9780451524935', available: 2 }
            ],
            loans: [],
            attendance: [],
            adminPasscode: 'admin123' // Default admin passcode
        };
        fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
        return initialData;
    }
    return JSON.parse(fs.readFileSync(DB_FILE));
}

function saveDB(data) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// --- API Routes ---

// Admin Authentication
app.post('/api/admin/auth', (req, res) => {
    const { passcode } = req.body;
    const db = getDB();
    if (passcode === db.adminPasscode) {
        res.json({ success: true, message: 'Access granted' });
    } else {
        res.status(401).json({ success: false, message: 'Invalid passcode' });
    }
});

// Get Stats
app.get('/api/stats', (req, res) => {
    const db = getDB();
    const today = new Date().toISOString().split('T')[0];
    
    const todayVisits = db.attendance.filter(a => a.date === today && a.action === 'in').length;
    
    // Calculate currently inside
    const studentStatus = {};
    db.attendance.forEach(a => { studentStatus[a.studentId] = a.action; });
    const currentlyInside = Object.values(studentStatus).filter(status => status === 'in').length;

    res.json({
        totalBooks: db.books.length,
        activeLoans: db.loans.filter(l => l.status === 'Active').length,
        todayVisits,
        currentlyInside
    });
});

// Attendance Gate
app.post('/api/attendance', (req, res) => {
    const { studentId } = req.body;
    if (!studentId) return res.status(400).json({ error: 'Student ID required' });

    const db = getDB();
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().split(' ')[0];

    // Determine if checking in or out
    const lastRecord = [...db.attendance].reverse().find(a => a.studentId === studentId);
    const action = (!lastRecord || lastRecord.action === 'out') ? 'in' : 'out';

    const record = {
        id: Date.now().toString(),
        studentId,
        studentName: `Student-${studentId}`, // Mocking name
        date: dateStr,
        timeIn: action === 'in' ? timeStr : lastRecord?.timeIn || '',
        timeOut: action === 'out' ? timeStr : '',
        action
    };

    db.attendance.push(record);
    saveDB(db);
    res.json({ success: true, action, message: `Successfully checked ${action}` });
});

// Books
app.get('/api/books', (req, res) => {
    const db = getDB();
    const { code } = req.query;
    if (code) {
        const book = db.books.find(b => b.code.toLowerCase() === code.toLowerCase());
        return book ? res.json(book) : res.status(404).json({ error: 'Book not found' });
    }
    res.json(db.books);
});

app.post('/api/books', (req, res) => {
    const { code, title, author, category, isbn } = req.body;
    const db = getDB();
    if (db.books.find(b => b.code === code)) return res.status(400).json({ error: 'Book code exists' });
    
    db.books.push({ code, title, author, category, isbn: isbn || '---', available: 1 });
    saveDB(db);
    res.json({ success: true });
});

// Checkout
app.post('/api/checkout', (req, res) => {
    const { bookCode, studentId } = req.body;
    const db = getDB();
    
    const book = db.books.find(b => b.code === bookCode);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    if (book.available <= 0) return res.status(400).json({ error: 'No copies available' });

    const issueDate = new Date();
    const dueDate = new Date(issueDate);
    dueDate.setDate(dueDate.getDate() + 7); // 7 calendar days

    const loan = {
        id: 'TX-' + Date.now(),
        bookCode,
        bookTitle: book.title,
        studentId,
        issueDate: issueDate.toISOString().split('T')[0],
        dueDate: dueDate.toISOString().split('T')[0],
        status: 'Active'
    };

    db.loans.push(loan);
    book.available -= 1;
    saveDB(db);
    res.json({ success: true, loan });
});

// Get Loans & Attendance Logs
app.get('/api/loans', (req, res) => res.json(getDB().loans));
app.get('/api/attendance-logs', (req, res) => res.json(getDB().attendance));

app.listen(PORT, () => {
    console.log(`Prima Library Server running on http://localhost:${PORT}`);
});