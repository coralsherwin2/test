const express = require('express');
const router = express.Router();

module.exports = (db) => {

    // ==========================================
    //  1. SCHEDULE MANAGEMENT
    // ==========================================

    // GET ALL SCHEDULES
    router.get('/schedules', (req, res) => {
        const sql = "SELECT * FROM schedule ORDER BY schedule_id ASC";
        db.query(sql, (err, results) => {
            if (err) {
                console.error("Error fetching schedules:", err);
                return res.status(500).json({ error: err.message });
            }
            res.json(results);
        });
    });

    // CREATE NEW SCHEDULE
    router.post('/schedules', (req, res) => {
        const { shift_name, time_in, time_out } = req.body;
        
        // Basic validation
        if (!time_in || !time_out) {
            return res.status(400).json({ error: "Time In and Time Out are required" });
        }

        const sql = "INSERT INTO schedule (shift_name, time_in, time_out) VALUES (?, ?, ?)";
        
        db.query(sql, [shift_name, time_in, time_out], (err, result) => {
            if (err) {
                console.error("Error adding schedule:", err);
                return res.status(500).json({ error: err.message });
            }
            res.json({ message: "Schedule added successfully", id: result.insertId });
        });
    });

    // ==========================================
    //  2. EMPLOYEE MANAGEMENT
    // ==========================================

    // GET ALL EMPLOYEES (Joined with Role and Schedule names)
    router.get('/employees', (req, res) => {
        const sql = `
            SELECT u.user_id, u.username, u.first_name, u.last_name, u.email, 
                   r.role_name, 
                   s.shift_name, s.time_in, s.time_out 
            FROM users u
            LEFT JOIN roles r ON u.role_id = r.role_id
            LEFT JOIN schedule s ON u.schedule_id = s.schedule_id
            ORDER BY u.user_id DESC
        `;
        db.query(sql, (err, results) => {
            if (err) {
                console.error("Error fetching employees:", err);
                return res.status(500).json({ error: err.message });
            }
            res.json(results);
        });
    });

    // ADD NEW EMPLOYEE
    router.post('/employees', (req, res) => {
        const { username, password, first_name, last_name, email, role_id, schedule_id } = req.body;

        // Validation
        if (!username || !password || !email || !role_id || !schedule_id) {
            return res.status(400).json({ error: "All fields are required" });
        }

        // TODO: In production, hash the password here using bcrypt
        // const hash = await bcrypt.hash(password, 10);
        const password_hash = password; // Storing as plain text for now (dev only)

        const sql = `
            INSERT INTO users (username, password_hash, first_name, last_name, email, role_id, schedule_id) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        
        db.query(sql, [username, password_hash, first_name, last_name, email, role_id, schedule_id], (err, result) => {
            if (err) {
                // Check for duplicate username/email error
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ error: "Username or Email already exists" });
                }
                console.error("Error adding employee:", err);
                return res.status(500).json({ error: err.message });
            }
            res.json({ message: "Employee registered successfully!" });
        });
    });

    // ==========================================
    //  3. HELPER ROUTES (Dropdowns)
    // ==========================================

    // GET OPTIONS (For Roles & Schedules Dropdowns)
    router.get('/options', async (req, res) => {
        try {
            // We use db.promise() wrapper to run queries cleanly using await
            const [roles] = await db.promise().query("SELECT * FROM roles");
            const [schedules] = await db.promise().query("SELECT * FROM schedule");
            
            res.json({ roles, schedules });
        } catch (err) {
            console.error("Error fetching options:", err);
            // Fallback for older MySQL drivers that don't support .promise()
            if (err.type === 'TypeError') {
                 res.status(500).json({ error: "Database promise failed. Check server config." });
            } else {
                 res.status(500).json({ error: err.message });
            }
        }
    });

    return router;
};