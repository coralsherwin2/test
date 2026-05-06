const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');
const fs = require('fs'); 
const ExcelJS = require('exceljs');
const bcrypt = require('bcrypt'); // Ensure this is at the top of your file
require('dotenv').config();


const app = express();
const port = 8081; 

// --- MIDDLEWARE ---
app.use(cors());
app.use(bodyParser.json());

// --- STATIC FILE SERVING ---
app.use('/images', express.static(path.join(__dirname, 'public/images'))); 

const uploadDir = path.join(__dirname, 'public/images');
if (!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir, { recursive: true });
}

// --- DATABASE CONNECTION ---
const db = mysql.createPool({
    host: 'sql210.ezyro.com',
    user: 'ezyro_41842488',
    password: 'CORALsherwin.123', 
    database: 'ezyro_41842488_tip_ams_database',
    timezone: '+08:00' 
});

db.getConnection((err, connection) => {
    if (err) {
        console.error("Error connecting to database:", err);
    } else {
        console.log("Connected to MySQL Database");
        connection.release();
    }
});

const storage = multer.diskStorage({
    destination: (req, file, cb) => { cb(null, 'public/images'); },
    filename: (req, file, cb) => { cb(null, `avatar_${Date.now()}${path.extname(file.originalname)}`); }
});
const upload = multer({ storage: storage });

// ============================================
//               1. AUTH & LOGIN
// ============================================

// app.post('/api/reset-admin-password', (req, res) => {
//     const { username, newPassword } = req.body;
//     const sql = "UPDATE users SET password_hash = ? WHERE username = ? AND role_id = 1";
//     db.query(sql, [newPassword, username], (err, result) => {
//         if (err) return res.json({ status: "Error", message: "Database Error" });
//         if (result.affectedRows > 0) return res.json({ status: "Success", message: "Password Updated Successfully" });
//         return res.json({ status: "Error", message: "Admin user not found" });
//     });
// });

app.post('/api/reset-admin-password', async (req, res) => {
    const { username, newPassword } = req.body;

    if (!username || !newPassword) {
        return res.json({ status: "Error", message: "Missing username or password" });
    }

    try {
        // ✅ 1. Hash the new password
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

        // ✅ 2. Update the user (Removed the 'role_id = 1' restriction)
        const sql = "UPDATE users SET password_hash = ? WHERE username = ?";
        
        db.query(sql, [hashedPassword, username], (err, result) => {
            if (err) {
                console.error("Reset Error:", err);
                return res.json({ status: "Error", message: "Database Error" });
            }
            
            if (result.affectedRows > 0) {
                return res.json({ status: "Success", message: "Password Updated Successfully" });
            }
            
            // If we reach here, it means the username typed doesn't exist in the DB
            return res.json({ status: "Error", message: "User not found in database" });
        });
    } catch (error) {
        console.error("Hashing Error:", error);
        return res.json({ status: "Error", message: "Encryption failed" });
    }
});

// app.post('/login', (req, res) => {
//     const sql = `
//         SELECT u.*, s.time_in AS sched_time_in, s.time_out AS sched_time_out, c.name AS category_name
//         FROM users u
//         LEFT JOIN schedule s ON u.schedule_id = s.schedule_id
//         LEFT JOIN categories c ON u.category_id = c.category_id
//         WHERE u.username = ?
//     `;
//     db.query(sql, [req.body.username], (err, data) => {
//         if(err) return res.json({ loginStatus: false, Error: "Query Error" });
//         if(data.length > 0) {
//             const user = data[0];
//             if(req.body.password === user.password_hash) {
//                 // ✅ We removed the "role_id === 1" lock here!
//                 delete user.password_hash;
//                 return res.json({ loginStatus: true, status: "Success", user: user });
//             } else {
//                 return res.json({ loginStatus: false, Error: "Incorrect Password" });
//             }
//         } else {
//             return res.json({ loginStatus: false, Error: "User not found" });
//         }
//     });
// });



app.post('/login', (req, res) => {
    const { username, password } = req.body;

    const sql = `
        SELECT u.*, s.time_in AS sched_time_in, s.time_out AS sched_time_out, c.name AS category_name
        FROM users u
        LEFT JOIN schedule s ON u.schedule_id = s.schedule_id
        LEFT JOIN categories c ON u.category_id = c.category_id
        WHERE u.username = ?
    `;

    db.query(sql, [username], async (err, data) => {
        if (err) return res.json({ loginStatus: false, Error: "Query Error" });
        
        if (data.length > 0) {
            const user = data[0];

            try {
                // ✅ Use bcrypt.compare to verify the hashed password
                const isMatch = await bcrypt.compare(password, user.password_hash);

                if (isMatch) {
                    // Security: Remove the hash before sending the user object to frontend
                    delete user.password_hash; 
                    
                    return res.json({ 
                        loginStatus: true, 
                        status: "Success", 
                        user: user 
                    });
                } else {
                    return res.json({ loginStatus: false, Error: "Incorrect Password" });
                }
            } catch (compareError) {
                console.error("Bcrypt Error:", compareError);
                return res.json({ loginStatus: false, Error: "Verification Error" });
            }
        } else {
            return res.json({ loginStatus: false, Error: "User not found" });
        }
    });
});

// ✅ ADD THIS ROUTE TO server.js
app.put('/api/users/update/:id', async (req, res) => {
    const userId = req.params.id;
    // These fields must match the 'name' attributes in your Frontend Edit Modal
    const { first_name, last_name, username, email, password, role_id, category_id } = req.body;

    try {
        let sql = "UPDATE users SET first_name = ?, last_name = ?, username = ?, email = ?, role_id = ?, category_id = ?";
        let params = [first_name, last_name, username, email, role_id, category_id];

        // ✅ THE FIX: If a password was typed in the edit form, hash it!
        if (password && password.trim() !== "") {
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(password, saltRounds);
            
            sql += ", password_hash = ?";
            params.push(hashedPassword);
        }

        sql += " WHERE user_id = ?";
        params.push(userId);

        db.query(sql, params, (err, result) => {
            if (err) {
                console.error("Update Error:", err);
                return res.json({ Status: "Error", message: "Database Update Failed" });
            }
            return res.json({ Status: "Success", message: "User updated and secured!" });
        });
    } catch (error) {
        console.error("Hashing Error:", error);
        return res.json({ Status: "Error", message: "Encryption failed during update." });
    }
});


app.post('/api/employee_login', (req, res) => {
    const sql = `
        SELECT u.*, s.time_in AS sched_time_in, s.time_out AS sched_time_out, c.name AS category_name
        FROM users u 
        LEFT JOIN schedule s ON u.schedule_id = s.schedule_id
        LEFT JOIN categories c ON u.category_id = c.category_id
        WHERE u.username = ? 
    `;
    db.query(sql, [req.body.username], (err, data) => {
        if(err) return res.json({ loginStatus: false, Error: "Query Error" });
        if(data.length > 0) {
            const employee = data[0];
            if(req.body.password === employee.password_hash) {
                delete employee.password_hash;
                let redirectTo = '/EmpDashboard'; 
                if (employee.role_id === 1) redirectTo = '/dashboard'; 
                
                return res.json({ loginStatus: true, employee: employee, redirectTo: redirectTo });
            } else {
                return res.json({ loginStatus: false, Error: "Invalid Password" });
            }
        } else {
            return res.json({ loginStatus: false, Error: "Employee ID not found" });
        }
    });
});

// ✅ ADDED: Admin Profile Fetch (Fixes the 404 console errors on AdminHeader)
// app.get('/api/admin/profile/:id', (req, res) => {
//     const id = req.params.id;
//     // We select first_name and last_name specifically to avoid "Admin" default
//     const sql = "SELECT user_id, username, first_name, last_name, profile_pic, email FROM users WHERE user_id = ?";
//     db.query(sql, [id], (err, result) => {
//         if (err) return res.json({ Status: "Error", Error: err });
//         // Return the first object found
//         if (result.length > 0) {
//             return res.status(200).json(result[0]);
//         } else {
//             return res.json({ Status: "Error", Error: "User not found" });
//         }
//     });
// });

app.get('/api/admin/profile/:id', (req, res) => {
    const id = req.params.id;
    const sql = "SELECT user_id, username, first_name, last_name, profile_pic, email FROM users WHERE user_id = ?";
    
    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).json({ Status: "Error", message: err.message });
        
        if (result.length > 0) {
            // ✅ CHANGE: Wrap the result in a 'data' key to match your frontend expectations
            return res.status(200).json({
                Status: "Success",
                data: result[0] 
            });
        } else {
            return res.status(404).json({ Status: "Error", message: "Admin not found" });
        }
    });
});

app.get('/api/user/profile/:id', (req, res) => {
    const id = req.params.id;
    const sql = `
        SELECT u.user_id, u.first_name, u.middle_name, u.last_name, u.username, u.email, u.profile_pic, c.name AS category_name 
        FROM users u 
        LEFT JOIN categories c ON u.category_id = c.category_id 
        WHERE u.user_id = ?
    `;
    db.query(sql, [id], (err, data) => {
        if (err) return res.json({ status: "Error" });
        if (data.length > 0) return res.json({ status: "Success", data: data[0] });
        return res.json({ status: "Error", message: "User not found" });
    });
});


app.get('/api/user/progress/:id', (req, res) => {
    const userId = req.params.id;

    const sql = `
        SELECT 
            u.total_required_hours,
            COALESCE(SUM(TIMESTAMPDIFF(SECOND, t.time_in, t.time_out)) / 3600, 0) as rendered_hours
        FROM users u
        LEFT JOIN time_logs t ON u.user_id = t.user_id
        WHERE u.user_id = ?
        GROUP BY u.user_id`;

    db.query(sql, [userId], (err, result) => {
        if (err) {
            console.error("SQL Error:", err);
            return res.json({ Status: "Error", message: err.message });
        }
        
        if (result.length > 0) {
            // ✅ THE FIX: Convert to Number before calling .toFixed()
            const rawHours = Number(result[0].rendered_hours) || 0;
            
            return res.json({ 
                Status: "Success", 
                rendered: rawHours.toFixed(2), 
                required: result[0].total_required_hours || 0
            });
        }
        res.json({ Status: "Success", rendered: "0.00", required: 0 });
    });
});

// ============================================
//           2. ATTENDANCE OPERATIONS
// ============================================

// app.post('/api/attendance/clock-in', (req, res) => {
//     const { user_id } = req.body;
//     const checkSql = "SELECT * FROM time_logs WHERE user_id = ? AND log_date = CURDATE() AND time_out IS NULL";
//     db.query(checkSql, [user_id], (err, result) => {
//         if(err) return res.json({Status: "Error", Error: err.sqlMessage});
//         if(result.length > 0) return res.json({Status: "Error", Error: "You are already clocked in."});
        
//         const sql = "INSERT INTO time_logs (user_id, log_date, time_in) VALUES (?, CURDATE(), CURRENT_TIME())";
//         db.query(sql, [user_id], (err, result) => {
//             if(err) return res.json({Status: "Error", Error: "Clock In Failed"});
//             return res.json({Status: "Success", timeIn: new Date().toLocaleTimeString('en-GB')});
//         });
//     });
// });

// app.post('/api/attendance/clock-in', (req, res) => {
//     const { user_id, half_day_mode } = req.body; // half_day_mode: 'none', 'AM', 'PM', or 'Holiday'

//     // ✅ STEP 1: ALGORITHM CHECK (Prevent multiple clock-ins per day)
//     // We check if ANY entry exists for this user today, regardless of time_out status.
//     const checkDailySql = "SELECT * FROM time_logs WHERE user_id = ? AND log_date = CURDATE()";
    
//     db.query(checkDailySql, [user_id], (err, result) => {
//         if (err) return res.json({ Status: "Error", Error: err.sqlMessage });
        
//         // If MySQL returns a row, it means they already punched in once today.
//         if (result.length > 0) {
//             return res.json({ 
//                 Status: "Error", 
//                 Error: "Already clocked once today." 
//             });
//         }
        
//         // ✅ STEP 2: GET SCHEDULE LOGIC
//         // Only runs if the user hasn't clocked in yet today.
//         const schedSql = `
//             SELECT s.time_in 
//             FROM schedule s 
//             JOIN users u ON s.schedule_id = u.schedule_id 
//             WHERE u.user_id = ?
//         `;

//         db.query(schedSql, [user_id], (err, schedResult) => {
//             let status = 'On-time';
            
//             if (!err && schedResult.length > 0) {
//                 const scheduledIn = schedResult[0].time_in;
//                 // Get current time in HH:MM:SS format for accurate string comparison
//                 const currentTime = new Date().toTimeString().split(' ')[0];
                
//                 // Priority Logic: Selection > Late Check
//                 if (half_day_mode === 'AM') status = 'Half-day AM';
//                 else if (half_day_mode === 'PM') status = 'Half-day PM';
//                 else if (half_day_mode === 'Holiday') status = 'Holiday';
//                 else if (currentTime > scheduledIn) status = 'Late';
//             }

//             // ✅ STEP 3: INSERT THE LOG
//             const sql = "INSERT INTO time_logs (user_id, log_date, time_in, status) VALUES (?, CURDATE(), CURRENT_TIME(), ?)";
//             db.query(sql, [user_id, status], (err, insertResult) => {
//                 if (err) {
//                     console.error("Insert Error:", err);
//                     return res.json({ Status: "Error", Error: "Clock In Failed" });
//                 }
                
//                 return res.json({ 
//                     Status: "Success", 
//                     timeIn: new Date().toLocaleTimeString('en-GB'), 
//                     status: status 
//                 });
//             });
//         });
//     });
// });

app.post('/api/attendance/clock-in', (req, res) => {
    const { user_id, half_day_mode } = req.body;

    const checkDailySql = "SELECT * FROM time_logs WHERE user_id = ? AND log_date = CURDATE()";
    
    db.query(checkDailySql, [user_id], (err, result) => {
        if (err) return res.json({ Status: "Error", Error: err.sqlMessage });
        if (result.length > 0) return res.json({ Status: "Error", Error: "Already clocked in today." });

        const infoSql = `
            SELECT s.time_in, c.name as category_name
            FROM users u
            LEFT JOIN schedule s ON u.schedule_id = s.schedule_id 
            LEFT JOIN categories c ON u.category_id = c.category_id
            WHERE u.user_id = ?
        `;

        db.query(infoSql, [user_id], (err, infoResult) => {
            let status = 'On-time';
            
            if (!err && infoResult.length > 0) {
                const user = infoResult[0];
                const currentTime = new Date();

                if (half_day_mode === 'AM') {
                    status = 'Half-day AM';
                } else if (half_day_mode === 'PM') {
                    status = 'Half-day PM';
                } 
                // ✅ REFINED LATE LOGIC
                else if (user.category_name !== 'Student Assistance' && user.time_in) {
                    const [sHour, sMin, sSec] = user.time_in.split(':').map(Number);
                    
                    const scheduledDate = new Date();
                    scheduledDate.setHours(sHour, sMin, sSec || 0, 0);

                    // Add 15-minute grace period
                    const gracePeriodLimit = new Date(scheduledDate.getTime() + 15 * 60000);

                    // DEBUG: console.log(`Current: ${currentTime} | Limit: ${gracePeriodLimit}`);

                    if (currentTime > gracePeriodLimit) {
                        status = 'Late';
                    }
                }
            }

            const sql = "INSERT INTO time_logs (user_id, log_date, time_in, status) VALUES (?, CURDATE(), CURRENT_TIME(), ?)";
            db.query(sql, [user_id, status], (err) => {
                if (err) return res.json({ Status: "Error", Error: "Clock In Failed" });
                
                return res.json({ 
                    Status: "Success", 
                    timeIn: new Date().toLocaleTimeString('en-GB', { hour12: false }), 
                    status: status 
                });
            });
        });
    });
});

// app.post('/api/attendance/clock-out', (req, res) => {
//     const { user_id } = req.body;
//     const sql = "UPDATE time_logs SET time_out = CURRENT_TIME() WHERE user_id = ? AND log_date = CURDATE() AND time_out IS NULL";
//     db.query(sql, [user_id], (err, result) => {
//         if(err) return res.json({Status: "Error", Error: err.sqlMessage || "Clock Out Failed"});
//         return res.json({Status: "Success", timeOut: new Date().toLocaleTimeString('en-GB')});
//     });
// });

// app.post('/api/attendance/clock-out', (req, res) => {
//     const { user_id } = req.body;

//     // 1. Get current log and user schedule
//     const sqlData = `
//         SELECT a.log_id, a.status as current_status, s.time_out as scheduled_out 
//         FROM time_logs a 
//         JOIN users u ON a.user_id = u.user_id 
//         JOIN schedule s ON u.schedule_id = s.schedule_id 
//         WHERE a.user_id = ? AND a.log_date = CURDATE() AND a.time_out IS NULL`;

//     db.query(sqlData, [user_id], (err, result) => {
//         if (err || result.length === 0) return res.json({Status: "Error", Error: "Active log not found."});

//         const { log_id, current_status, scheduled_out } = result[0];
//         const currentTime = new Date().toTimeString().split(' ')[0];
//         let finalStatus = current_status;

//         // 2. Only auto-detect OT/Undertime if it's a normal 'On-time' or 'Late' day
//         if (current_status === 'On-time' || current_status === 'Late') {
//             if (currentTime > scheduled_out) finalStatus = 'Overtime';
//             else if (currentTime < scheduled_out) finalStatus = 'Undertime';
//         }

//         // 3. Update Log
//         const sql = "UPDATE time_logs SET time_out = CURRENT_TIME(), status = ? WHERE log_id = ?";
//         db.query(sql, [finalStatus, log_id], (err, updateResult) => {
//             if(err) return res.json({Status: "Error", Error: "Clock Out Failed"});
//             return res.json({Status: "Success", timeOut: new Date().toLocaleTimeString('en-GB'), status: finalStatus});
//         });
//     });
// });

app.post('/api/attendance/clock-out', (req, res) => {
    const { user_id } = req.body;

    const sql = `
        SELECT a.log_id, a.time_in, a.status AS initial_status, c.name AS category_name
        FROM time_logs a
        JOIN users u ON a.user_id = u.user_id
        JOIN categories c ON u.category_id = c.category_id
        WHERE a.user_id = ? AND a.log_date = CURDATE() AND a.time_out IS NULL
        LIMIT 1`;

    db.query(sql, [user_id], (err, result) => {
        if (err) return res.status(500).json({ Status: "Error", message: err.message });
        if (result.length === 0) return res.json({ Status: "Error", message: "No active clock-in found." });

        const log = result[0];
        const timeIn = new Date(`1970-01-01T${log.time_in}`);
        const timeOut = new Date();
        const currentTimeStr = timeOut.toTimeString().split(' ')[0];
        
        const diffMs = new Date(`1970-01-01T${currentTimeStr}`) - timeIn;
        const renderedMins = Math.floor(diffMs / (1000 * 60));

        // ✅ FIX: Start with the initial status (Late/On-time/Half-day) 
        // so we don't accidentally "forgive" lateness.
        let finalStatus = log.initial_status; 

        // ✅ LOGIC ENGINE REFINEMENT
        switch (log.category_name) {
            case 'Computer Laboratory Assistant': // Added Sherwin's specific category name
            case 'CLA':
                const claTarget = log.initial_status.includes('Half-day') ? 300 : 600;
                if (renderedMins < claTarget) {
                    finalStatus = log.initial_status === 'Late' ? 'Late & Undertime' : 'Undertime';
                } else if (renderedMins >= 660 && !log.initial_status.includes('Half-day')) {
                    finalStatus = 'Overtime';
                }
                break;

            case 'On The Job Trainees':
                const ojtTarget = log.initial_status.includes('Half-day') ? 240 : 480;
                if (renderedMins < ojtTarget) {
                    finalStatus = log.initial_status === 'Late' ? 'Late & Undertime' : 'Undertime';
                } else if (renderedMins > 480 && !log.initial_status.includes('Half-day')) {
                    finalStatus = 'Overtime';
                }
                break;

            case 'Student Assistance':
                finalStatus = 'On-time'; // S.A. is always on-time due to flexi-sched
                break;
        }

        const updateSql = `
            UPDATE time_logs 
            SET time_out = CURRENT_TIME(), 
                status = ? 
            WHERE log_id = ?`;

        db.query(updateSql, [finalStatus, log.log_id], (updateErr) => {
            if (updateErr) return res.status(500).json({ Status: "Error" });
            return res.json({ 
                Status: "Success", 
                message: `Clock-out successful as ${finalStatus}`,
                renderedMinutes: renderedMins 
            });
        });
    });
});

app.post('/api/attendance/break-start', (req, res) => {
    const { user_id } = req.body;
    const sql = "UPDATE time_logs SET break_start = CURRENT_TIME() WHERE user_id = ? AND log_date = CURDATE() AND time_out IS NULL";
    db.query(sql, [user_id], (err, result) => {
        if(err) return res.json({Status: "Error", Error: err.sqlMessage});
        return res.json({Status: "Success", breakStart: new Date().toLocaleTimeString('en-GB')});
    });
});

app.post('/api/attendance/break-end', (req, res) => {
    const { user_id } = req.body;
    const sql = "UPDATE time_logs SET break_end = CURRENT_TIME() WHERE user_id = ? AND log_date = CURDATE() AND time_out IS NULL";
    db.query(sql, [user_id], (err, result) => {
        if(err) return res.json({Status: "Error", Error: err.sqlMessage});
        return res.json({Status: "Success", breakEnd: new Date().toLocaleTimeString('en-GB')});
    });
});

app.get('/api/attendance/status/:id', (req, res) => {
    const userId = req.params.id;
    const sql = "SELECT * FROM time_logs WHERE user_id = ? AND log_date = CURDATE() AND time_out IS NULL";
    db.query(sql, [userId], (err, result) => {
        if (err) return res.json({ Status: "Error", Error: err.sqlMessage });
        return res.json({ Status: "Success", isTimedIn: result.length > 0 });
    });
});

// app.get('/api/attendance/history/:id', (req, res) => {
//     const userId = req.params.id;
//     const sql = `
//         SELECT 
//             DATE_FORMAT(log_date, '%Y-%m-%d') AS log_date, 
//             TIME_FORMAT(time_in, '%H:%i:%s') AS time_in, 
//             TIME_FORMAT(time_out, '%H:%i:%s') AS time_out,
//             TIME_FORMAT(break_start, '%H:%i:%s') AS break_start,
//             TIME_FORMAT(break_end, '%H:%i:%s') AS break_end
//         FROM time_logs 
//         WHERE user_id = ? 
//         ORDER BY log_id DESC LIMIT 10
//     `;
//     db.query(sql, [userId], (err, result) => {
//         if(err) return res.json({Status: "Error", Error: "DB Error"});
//         return res.json({Status: "Success", Result: result});
//     });
// });

app.get('/api/attendance/history/:id', (req, res) => {
    const userId = req.params.id;
    const sql = `
        SELECT 
            DATE_FORMAT(log_date, '%Y-%m-%d') AS log_date, 
            TIME_FORMAT(time_in, '%H:%i:%s') AS time_in, 
            TIME_FORMAT(time_out, '%H:%i:%s') AS time_out,
            TIME_FORMAT(break_start, '%H:%i:%s') AS break_start,
            TIME_FORMAT(break_end, '%H:%i:%s') AS break_end
        FROM time_logs 
        WHERE user_id = ? 
        ORDER BY log_date DESC, time_in DESC
    `; // ❌ LIMIT 10 REMOVED!
    db.query(sql, [userId], (err, result) => {
        if(err) return res.json({Status: "Error", Error: "DB Error"});
        return res.json({Status: "Success", Result: result});
    });
});


app.post('/api/reports/generate', (req, res) => {
    const { startDate, endDate, category, type } = req.body;
    
    let sql = `
        SELECT 
            u.first_name, u.last_name, u.username AS employee_id, 
            c.name AS category,
            u.total_required_hours AS target_goal,
            COALESCE(SUM(TIMESTAMPDIFF(SECOND, t.time_in, t.time_out)) / 3600, 0) as total_rendered,
            COUNT(CASE WHEN t.status = 'Late' THEN 1 END) as late_count,
            COUNT(CASE WHEN t.status = 'Undertime' THEN 1 END) as undertime_count
        FROM users u
        JOIN categories c ON u.category_id = c.category_id
        LEFT JOIN time_logs t ON u.user_id = t.user_id
        WHERE t.log_date BETWEEN ? AND ?
    `;

    const params = [startDate, endDate];

    if (category) {
        sql += ` AND c.name = ?`;
        params.push(category);
    }

    sql += ` GROUP BY u.user_id`;

    db.query(sql, params, (err, results) => {
        if (err) return res.status(500).json({ Status: "Error", message: err.message });
        
        // Format decimals for Excel readability
        const formattedResults = results.map(row => ({
            ...row,
            total_rendered: Number(row.total_rendered).toFixed(2),
            progress: row.target_goal > 0 
                ? ((row.total_rendered / row.target_goal) * 100).toFixed(1) + "%" 
                : "N/A"
        }));

        res.json({ Status: "Success", data: formattedResults });
    });
});

// ============================================
//        admin updates log status (e.g. to correct mistakes or mark verified)
// ============================================

app.put('/api/admin/update-log-status', (req, res) => {
    // 1. Destructure from req.body
    const { log_id, status } = req.body;

    // 2. SQL query - Ensure the column is 'log_id'
    const sql = "UPDATE time_logs SET status = ?, admin_verified = 1 WHERE log_id = ?";
    
    db.query(sql, [status, log_id], (err, result) => {
        if(err) {
            console.error("SQL Error:", err);
            return res.json({ Status: "Error", message: err.sqlMessage });
        }
        
        // 3. Important: Check if a row was actually found
        if (result.affectedRows === 0) {
            return res.json({ Status: "Error", message: "Record not found in database." });
        }

        return res.json({ Status: "Success" });
    });
});


// UPDATE ADMIN PROFILE (PIC AND NAME)
// ✅ Update Admin Profile Info
app.put('/api/admin/update-profile', (req, res) => {
    const { id, first_name, last_name, email } = req.body;

    if (!id) return res.json({ Status: "Error", Message: "User ID is required" });

    const sql = "UPDATE users SET first_name = ?, last_name = ?, email = ? WHERE user_id = ?";
    
    db.query(sql, [first_name, last_name, email, id], (err, result) => {
        if (err) return res.json({ Status: "Error", Message: err.message });
        
        if (result.affectedRows === 0) return res.json({ Status: "Error", Message: "User not found" });

        // Send back the combined name for the Frontend to use in LocalStorage
        return res.json({ 
            Status: "Success", 
            newName: `${first_name} ${last_name}`.trim(),
            updatedUser: { first_name, last_name, email }
        });
    });
});



// ============================================
//        3. DASHBOARD STATS
// ============================================

app.get('/api/dashboard-stats', (req, res) => {
    // ✅ Change: Count all users except Admins (role_id != 1)
    const sql = `
        SELECT 
            (SELECT COUNT(*) FROM users WHERE role_id != 1) AS total_employees,
            (SELECT COUNT(DISTINCT user_id) FROM time_logs WHERE log_date = CURDATE()) AS present_today,
            (SELECT COUNT(*) FROM categories) AS total_depts
    `;
    
    db.query(sql, (err, data) => {
        if (err) {
            console.error("Stats Fetch Error:", err);
            return res.json({ status: "Error", message: "Error fetching stats" });
        }

        const stats = data[0];
        
        // Logic for absence: Total Population - Those who clocked in today
        const absentCount = stats.total_employees - stats.present_today;
        
        return res.json({ 
            status: "Success", 
            total_employees: stats.total_employees, // This will now show "1"
            present_today: stats.present_today,
            absent_today: absentCount < 0 ? 0 : absentCount, 
            total_depts: stats.total_depts
        });
    });
});

// app.get('/api/recent-activity', (req, res) => {
//     const sql = `
//         SELECT u.username AS name, u.user_id, c.name AS dept, DATE_FORMAT(a.time_in, '%h:%i %p') AS time
//         FROM time_logs a JOIN users u ON a.user_id = u.user_id
//         LEFT JOIN categories c ON u.category_id = c.category_id
//         WHERE a.log_date = CURDATE() ORDER BY a.time_in DESC LIMIT 5
//     `;
//     db.query(sql, (err, data) => {
//         if (err) return res.json({ status: "Error" });
//         return res.json({ status: "Success", data: data });
//     });
// });

// ✅ NEW: Fetch ALL log activity history for the "See All" modal
// app.get('/api/all-activity', (req, res) => {
//     const sql = `
//         SELECT 
//             u.username AS name, 
//             u.user_id, 
//             c.name AS dept, 
//             DATE_FORMAT(a.log_date, '%b %d, %Y') AS date,
//             DATE_FORMAT(a.time_in, '%h:%i %p') AS time
//         FROM time_logs a
//         JOIN users u ON a.user_id = u.user_id
//         LEFT JOIN categories c ON u.category_id = c.category_id
//         ORDER BY a.log_date DESC, a.time_in DESC
//     `;
//     db.query(sql, (err, data) => {
//         if (err) return res.json({ status: "Error", message: "DB Error" });
//         return res.json({ status: "Success", data: data });
//     });
// });

// ==========================================
// 1. DASHBOARD CARD ROUTE (Top 5 only + Status)
// ==========================================
// app.get('/api/recent-activity', (req, res) => {
//     const sql = `
//         SELECT 
//             u.username AS name, 
//             u.user_id, 
//             c.name AS dept, 
//             DATE_FORMAT(a.time_in, '%h:%i %p') AS time,
//             IF(a.time_in > s.time_in, 'Late', 'On Time') AS status
//         FROM time_logs a
//         JOIN users u ON a.user_id = u.user_id
//         LEFT JOIN categories c ON u.category_id = c.category_id
//         LEFT JOIN schedule s ON u.schedule_id = s.schedule_id
//         ORDER BY a.log_date DESC, a.time_in DESC 
//         LIMIT 5
//     `;
//     db.query(sql, (err, data) => {
//         if (err) {
//             console.error("Error fetching recent activity:", err);
//             return res.json({ status: "Error", message: "DB Error" });
//         }
//         return res.json({ status: "Success", data: data });
//     });
// });

app.get('/api/recent-activity', (req, res) => {
    const sql = `
        SELECT 
            a.log_id, -- ✅ CRITICAL: This MUST be here so the Admin can edit it!
            u.username AS name, 
            u.user_id, 
            c.name AS dept, 
            DATE_FORMAT(a.time_in, '%h:%i %p') AS time,
            a.status  -- ✅ Pull status directly from the table column
        FROM time_logs a
        JOIN users u ON a.user_id = u.user_id
        LEFT JOIN categories c ON u.category_id = c.category_id
        LEFT JOIN schedule s ON u.schedule_id = s.schedule_id
        ORDER BY a.log_date DESC, a.time_in DESC 
        LIMIT 5
    `;
    db.query(sql, (err, data) => {
        if (err) {
            console.error("Error fetching recent activity:", err);
            return res.json({ status: "Error", message: "DB Error" });
        }
        return res.json({ status: "Success", data: data });
    });
});

// ==========================================
// 2. "SEE ALL HISTORY" MODAL ROUTE (All Data)
// ==========================================
app.get('/api/all-activity', (req, res) => {
    const sql = `
        SELECT 
            u.username AS name, 
            u.user_id, 
            c.name AS dept, 
            DATE_FORMAT(a.log_date, '%b %d, %Y') AS date,
            DATE_FORMAT(a.time_in, '%h:%i %p') AS time
        FROM time_logs a
        JOIN users u ON a.user_id = u.user_id
        LEFT JOIN categories c ON u.category_id = c.category_id
        ORDER BY a.log_date DESC, a.time_in DESC
    `;
    db.query(sql, (err, data) => {
        if (err) return res.json({ status: "Error", message: "DB Error" });
        return res.json({ status: "Success", data: data });
    });
});

// ============================================
//        4. CATEGORY MANAGEMENT
// ============================================

app.get('/api/categories', (req, res) => {
    // ✅ Remove the WHERE clause to fetch both Active and Inactive categories
    const sql = "SELECT * FROM categories"; 
    
    db.query(sql, (err, data) => {
        if (err) {
            console.error("Database Error (Categories):", err);
            return res.status(500).json({ Status: "Error", Error: err.message });
        }
        // Success: This will now return the full list
        return res.json({ Status: "Success", data: data || [] });
    });
});

// app.post('/api/add-category', (req, res) => {
//     const { name, short_code, description } = req.body;
//     const sql = "INSERT INTO categories (name, short_code, description, status) VALUES (?, ?, ?, 'Active')";
//     db.query(sql, [name, short_code, description], (err, result) => {
//         if(err) return res.json({ status: "Error" });
//         return res.json({ status: "Success", message: "Category Added" });
//     });
// });

// app.put('/api/update-category', (req, res) => {
//     const sql = "UPDATE categories SET name = ?, short_code = ?, description = ? WHERE category_id = ?";
//     db.query(sql, [req.body.name, req.body.short_code, req.body.description, req.body.id], (err, result) => {
//         if(err) return res.json({status: "Error"});
//         return res.json({status: "Success"});
//     });
// });

// ==========================================
// CATEGORY MANAGEMENT ROUTES
// ==========================================

// 1. ADD Category
app.post('/api/add-category', (req, res) => {
    const { name, short_code, description, status } = req.body;
    
    const sql = "INSERT INTO categories (name, short_code, description, status) VALUES (?, ?, ?, ?)";
    db.query(sql, [name, short_code, description, status], (err, result) => {
        if (err) {
            console.error("Add Category Error:", err);
            return res.json({ status: "Error", message: "Failed to add category." });
        }
        return res.json({ status: "Success", message: "Category Added!" });
    });
});

// 2. UPDATE Category
// app.put('/api/update-category', (req, res) => {
//     // We destructure exactly what the frontend sends
//     const { id, name, short_code, description, status } = req.body;
    
//     const sql = "UPDATE categories SET name = ?, short_code = ?, description = ?, status = ? WHERE category_id = ?";
//     db.query(sql, [name, short_code, description, status, id], (err, result) => {
//         if (err) {
//             console.error("Update Category Error:", err);
//             return res.json({ status: "Error", message: "Failed to update category." });
//         }
//         return res.json({ status: "Success", message: "Category Updated!" });
//     });
// });

app.put('/api/update-category', (req, res) => {
    // Destructure the incoming data from AddCategoryModal
    const { id, name, short_code, description, status } = req.body;

    // ✅ Validation: Ensure ID exists before attempting update
    if (!id) {
        return res.json({ status: "Error", message: "Category ID is required for updates." });
    }

    const sql = "UPDATE categories SET name = ?, short_code = ?, description = ?, status = ? WHERE category_id = ?";
    
    // ✅ Note: Ensure 'status' from frontend matches your DB (e.g., 'Active' vs 'Inactive')
    db.query(sql, [name, short_code, description, status, id], (err, result) => {
        if (err) {
            console.error("Update Category Error:", err);
            return res.json({ status: "Error", message: "Database update failed." });
        }

        // Check if any row was actually updated
        if (result.affectedRows === 0) {
            return res.json({ status: "Error", message: "Category not found." });
        }

        return res.json({ status: "Success", message: "Category updated successfully!" });
    });
});

app.delete('/api/delete-category/:id', (req, res) => {
    const id = req.params.id;
    const sqlRemoveEmployees = "UPDATE users SET category_id = NULL WHERE category_id = ?";
    const sqlDeleteCategory = "DELETE FROM categories WHERE category_id = ?";
    db.query(sqlRemoveEmployees, [id], (err, result) => {
        db.query(sqlDeleteCategory, [id], (err, result) => {
            if(err) return res.json({ status: "Error" });
            return res.json({ status: "Success" });
        });
    });
});

// ============================================
//        5. EMPLOYEE / USER MANAGEMENT
// ============================================

// app.post('/api/employees', (req, res) => {
//     const { first_name, middle_name, last_name, username, email, password, category_id, time_in, time_out, deployment, role_id } = req.body;
//     const shift_name = `Shift: ${first_name}`;
//     const sqlSchedule = "INSERT INTO schedule (shift_name, time_in, time_out) VALUES (?, ?, ?)";
    
//     db.query(sqlSchedule, [shift_name, time_in, time_out], (err, scheduleResult) => {
//         if(err) return res.json({ Status: "Error" });
//         const newScheduleId = scheduleResult.insertId;
//         const sqlUser = `INSERT INTO users (first_name, middle_name, last_name, username, email, password_hash, role_id, category_id, schedule_id, deployment) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
//         const values = [first_name, middle_name, last_name, username, email, password, role_id, category_id, newScheduleId, deployment];

//         db.query(sqlUser, values, (err, userResult) => {
//             if(err) {
//                 if (err.code === 'ER_DUP_ENTRY') return res.json({ Status: "Error", message: "Username/Email taken." });
//                 return res.json({ Status: "Error", message: "Error adding user." });
//             }
//             return res.json({ Status: "Success", message: "User Created Successfully!" });
//         });
//     });
// });

// 1. Setup Multer for Employee Photos (Add this near your other Multer configs)
const empStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/images'); // Ensure this folder exists
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "_" + file.originalname);
    }
});
const uploadEmp = multer({ storage: empStorage });

// // 2. Updated Route to handle Profile Pictures
// app.post('/api/employees', uploadEmp.single('profile_pic'), (req, res) => {
//     const { 
//         first_name, middle_name, last_name, username, 
//         email, password, category_id, time_in, 
//         time_out, deployment, role_id 
//     } = req.body;

//     // Use the uploaded filename if it exists, otherwise use null
//     const profile_pic = req.file ? req.file.filename : null;

//     const shift_name = `Shift: ${first_name}`;
//     const sqlSchedule = "INSERT INTO schedule (shift_name, time_in, time_out) VALUES (?, ?, ?)";
    
//     db.query(sqlSchedule, [shift_name, time_in, time_out], (err, scheduleResult) => {
//         if(err) return res.json({ Status: "Error", message: "Schedule Error" });

//         const newScheduleId = scheduleResult.insertId;
//         const sqlUser = `INSERT INTO users 
//             (first_name, middle_name, last_name, username, email, password_hash, role_id, category_id, schedule_id, deployment, profile_pic) 
//             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        
//         const values = [
//             first_name, middle_name, last_name, username, 
//             email, password, role_id, category_id, 
//             newScheduleId, deployment, profile_pic // ✅ Now including the image filename
//         ];

//         db.query(sqlUser, values, (err, userResult) => {
//             if(err) {
//                 if (err.code === 'ER_DUP_ENTRY') return res.json({ Status: "Error", message: "Username/Email taken." });
//                 return res.json({ Status: "Error", message: "Error adding user." });
//             }
//             return res.json({ Status: "Success", message: "User Created Successfully!" });
//         });
//     });
// });

// app.post('/api/employees', uploadEmp.single('profile_pic'), (req, res) => {
//     const { 
//         first_name, middle_name, last_name, username, 
//         email, category_id, time_in, time_out, 
//         deployment, role_id, password, total_required_hours 
//     } = req.body;

//     const profile_pic = req.file ? req.file.filename : null;

//     // 1. Create the Schedule first
//     const shift_name = `Shift: ${first_name}`;
//     const sqlSchedule = "INSERT INTO schedule (shift_name, time_in, time_out) VALUES (?, ?, ?)";
    
//     db.query(sqlSchedule, [shift_name, time_in, time_out], (err, schedResult) => {
//         if(err) {
//             console.error("Schedule Error:", err);
//             return res.json({ Status: "Error", message: "Schedule creation failed." });
//         }

//         const schedule_id = schedResult.insertId;

//         // 2. Create the User (Matched to your password_hash column)
//         const sqlUser = `INSERT INTO users 
//             (first_name, middle_name, last_name, username, email, password_hash, role_id, category_id, deployment, profile_pic, schedule_id, total_required_hours) 
//             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

//         const values = [
//             first_name,
//             middle_name || "",
//             last_name,
//             username,
//             email || `${username}@tip.edu.ph`,
//             password || "12345", // ✅ This maps to password_hash
//             role_id,
//             category_id,
//             deployment,
//             profile_pic,
//             schedule_id,
//             total_required_hours || 0
//         ];

//         db.query(sqlUser, values, (err, userResult) => {
//             if(err) {
//                 console.error("SQL User Error:", err);
//                 return res.json({ Status: "Error", message: "User creation failed: " + err.sqlMessage });
//             }
//             return res.json({ Status: "Success", message: "Account Created Successfully!" });
//         });
//     });
// });



app.post('/api/employees', uploadEmp.single('profile_pic'), async (req, res) => {
    const { 
        first_name, middle_name, last_name, username, 
        email, category_id, time_in, time_out, 
        deployment, role_id, password, total_required_hours 
    } = req.body;

    const profile_pic = req.file ? req.file.filename : null;

    try {
        // ✅ 1. HASH THE PASSWORD
        // We use 10 salt rounds (industry standard)
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password || "12345", saltRounds);

        // 2. Create the Schedule first
        const shift_name = `Shift: ${first_name}`;
        const sqlSchedule = "INSERT INTO schedule (shift_name, time_in, time_out) VALUES (?, ?, ?)";
        
        db.query(sqlSchedule, [shift_name, time_in, time_out], (err, schedResult) => {
            if(err) {
                console.error("Schedule Error:", err);
                return res.json({ Status: "Error", message: "Schedule creation failed." });
            }

            const schedule_id = schedResult.insertId;

            // 3. Create the User (Using the NEW hashedPassword)
            const sqlUser = `INSERT INTO users 
                (first_name, middle_name, last_name, username, email, password_hash, role_id, category_id, deployment, profile_pic, schedule_id, total_required_hours) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

            const values = [
                first_name,
                middle_name || "",
                last_name,
                username,
                email || `${username}@tip.edu.ph`,
                hashedPassword, // ✅ Use the hashed version, not the plain text!
                role_id,
                category_id,
                deployment,
                profile_pic,
                schedule_id,
                total_required_hours || 0
            ];

            db.query(sqlUser, values, (err, userResult) => {
                if(err) {
                    console.error("SQL User Error:", err);
                    return res.json({ Status: "Error", message: "User creation failed: " + err.sqlMessage });
                }
                return res.json({ Status: "Success", message: "Account Created Successfully!" });
            });
        });
    } catch (error) {
        console.error("Hashing Error:", error);
        return res.json({ Status: "Error", message: "Password security encryption failed." });
    }
});

// ✅ GET ALL USERS (Employees)
app.get('/api/employees', (req, res) => {
    const sql = `
        SELECT 
            u.*, 
            c.name AS category_name, 
            r.role_name,
            s.time_in,    -- Now available for the table
            s.time_out    -- Now available for the table
        FROM users u 
        LEFT JOIN categories c ON u.category_id = c.category_id 
        LEFT JOIN roles r ON u.role_id = r.role_id
        LEFT JOIN schedule s ON u.schedule_id = s.schedule_id 
        WHERE u.role_id != 1
    `;
    db.query(sql, (err, data) => {
        if (err) return res.status(500).json({ Status: "Error", Error: err.message });
        // Send as 'Result' to match your Employees.jsx loadData logic
        return res.json({ Status: "Success", Result: data || [] }); 
    });
});
app.get('/api/employees/:id', (req, res) => {
    const id = req.params.id;
    const sql = `SELECT u.*, s.time_in, s.time_out FROM users u LEFT JOIN schedule s ON u.schedule_id = s.schedule_id WHERE u.user_id = ?`;
    db.query(sql, [id], (err, result) => {
        if(err) return res.json({Status: "Error"});
        return res.json({Status: "Success", Result: result});
    });
});

// app.put('/api/employees/:id', (req, res) => {
//     const id = req.params.id;
//     const { first_name, middle_name, last_name, username, email, category_id, deployment, time_in, time_out, role_id } = req.body;
//     const sqlUser = `UPDATE users SET first_name=?, middle_name=?, last_name=?, username=?, email=?, category_id=?, deployment=?, role_id=? WHERE user_id=?`;

//     db.query(sqlUser, [first_name, middle_name, last_name, username, email, category_id, deployment, role_id, id], (err, result) => {
//         if(err) {
//             if (err.code === 'ER_DUP_ENTRY') return res.json({ Status: "Error", Error: "Username/Email taken." });
//             return res.json({ Status: "Error", Error: "Error updating user" });
//         }
//         const sqlSchedule = `UPDATE schedule s JOIN users u ON s.schedule_id = u.schedule_id SET s.time_in = ?, s.time_out = ? WHERE u.user_id = ?`;
//         db.query(sqlSchedule, [time_in, time_out, id], (err, result) => {
//             if(err) return res.json({ Status: "Error" });
//             return res.json({ Status: "Success" });
//         });
//     });
// });

// // ✅ UPDATED: Added total_required_hours to the update logic!
app.put('/api/employees/:id', uploadEmp.single('profile_pic'), (req, res) => {
    const id = req.params.id;
    const { 
        first_name, middle_name, last_name, username, 
        email, category_id, time_in, 
        time_out, deployment, role_id,
        total_required_hours // ✅ Extract the new field from req.body
    } = req.body;

    let sqlUser = "";
    let values = [];

    // 1. Update User Table (Including total_required_hours)
    if (req.file) {
        const profile_pic = req.file.filename;
        sqlUser = `UPDATE users SET 
                    first_name=?, middle_name=?, last_name=?, username=?, 
                    email=?, role_id=?, category_id=?, deployment=?, 
                    profile_pic=?, total_required_hours=? 
                   WHERE user_id=?`;
        values = [first_name, middle_name, last_name, username, email, role_id, category_id, deployment, profile_pic, total_required_hours, id];
    } else {
        sqlUser = `UPDATE users SET 
                    first_name=?, middle_name=?, last_name=?, username=?, 
                    email=?, role_id=?, category_id=?, deployment=?, 
                    total_required_hours=? 
                   WHERE user_id=?`;
        values = [first_name, middle_name, last_name, username, email, role_id, category_id, deployment, total_required_hours, id];
    }

    db.query(sqlUser, values, (err, userResult) => {
        if(err) {
            console.error("User Update Error:", err);
            return res.json({ Status: "Error", message: "Error updating user." });
        }

        // 2. Find their Schedule ID and update their shift
        const getScheduleIdSql = "SELECT schedule_id FROM users WHERE user_id = ?";
        db.query(getScheduleIdSql, [id], (err, row) => {
            if(err || row.length === 0) return res.json({ Status: "Success", message: "User updated." });

            const schedule_id = row[0].schedule_id;
            const shift_name = `Shift: ${first_name}`;
            const sqlSchedule = "UPDATE schedule SET shift_name=?, time_in=?, time_out=? WHERE schedule_id=?";

            db.query(sqlSchedule, [shift_name, time_in, time_out, schedule_id], (err, scheduleResult) => {
                if(err) {
                    console.error("Schedule Update Error:", err);
                    return res.json({ Status: "Error", message: "Error updating schedule." });
                }
                return res.json({ Status: "Success", message: "Account Updated Successfully!" });
            });
        });
    });
});

// ✅ FIXED DELETE: Deletes time_logs first so MySQL doesn't throw a Foreign Key constraint error!
app.delete('/api/employees/:id', (req, res) => {
    const id = req.params.id;
    const deleteLogsSql = "DELETE FROM time_logs WHERE user_id = ?";
    db.query(deleteLogsSql, [id], (err1, result1) => {
        if(err1) return res.json({Status: "Error", Error: "Failed to clear user's attendance logs."});
        const deleteUserSql = "DELETE FROM users WHERE user_id = ?";
        db.query(deleteUserSql, [id], (err2, result2) => {
            if(err2) return res.json({Status: "Error", Error: "Failed to delete user."});
            return res.json({Status: "Success", message: "User completely removed."});
        });
    });
});

// ✅ RESTORED: Reset Password
app.put('/api/reset-password', (req, res) => {
    const { id, new_password } = req.body;
    const sql = "UPDATE users SET password_hash = ? WHERE user_id = ?";
    db.query(sql, [new_password, id], (err, result) => {
        if(err) return res.json({ Status: "Error", Error: "Database Error" });
        if (result.affectedRows > 0) return res.json({ Status: "Success", message: "Password reset successfully" });
        return res.json({ Status: "Error", Error: "User not found" });
    });
});

// ============================================
//        6. SCHEDULE & SETTINGS
// ============================================

app.get('/api/schedules', (req, res) => {
    const sql = "SELECT * FROM schedule";
    db.query(sql, (err, data) => {
        if(err) return res.json({ status: "Error" });
        return res.json({ status: "Success", data: data });
    });
});

// app.put('/api/update-settings', upload.single('image'), (req, res) => {
//     const { id, name } = req.body;
//     const file = req.file;
//     if (!id || id === 'undefined') return res.json({ status: "Error", message: "User ID is missing." });

//     let sql = file ? "UPDATE users SET username = ?, profile_pic = ? WHERE user_id = ?" : "UPDATE users SET username = ? WHERE user_id = ?";
//     let values = file ? [name, file.filename, id] : [name, id];

//     db.query(sql, values, (err, result) => {
//         if (err) return res.json({ status: "Error" });
//         return res.json({ status: "Success", image: file ? file.filename : null });
//     });
// });

app.put('/api/update-settings', upload.single('image'), (req, res) => {
    const { id, name } = req.body; // 'name' comes from your AdminProfile input
    const file = req.file;

    if (!id || id === 'undefined') {
        return res.json({ status: "Error", message: "User ID is missing." });
    }

    // ✅ LEAD PROGRAMMER TIP: Split the full name into parts for the other columns
    const nameParts = name.trim().split(" ");
    const firstName = nameParts[0];
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";

    // ✅ Update username, first_name, and last_name simultaneously
    let sql = file 
        ? "UPDATE users SET username = ?, first_name = ?, last_name = ?, profile_pic = ? WHERE user_id = ?" 
        : "UPDATE users SET username = ?, first_name = ?, last_name = ? WHERE user_id = ?";
    
    let values = file 
        ? [name, firstName, lastName, file.filename, id] 
        : [name, firstName, lastName, id];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("SQL Error:", err);
            return res.json({ status: "Error", message: "Database update failed." });
        }

        // ✅ Return the cleaned name so the frontend Context can update its memory
        return res.json({ 
            status: "Success", 
            name: name, // The full name
            image: file ? file.filename : null 
        });
    });
});

app.put('/api/update-user-profile', upload.single('image'), (req, res) => {
    const { id, first_name, middle_name, last_name } = req.body;
    const file = req.file;
    if (!id || id === 'undefined') return res.json({ status: "Error", message: "User ID is missing." });

    let sql = file 
        ? "UPDATE users SET first_name = ?, middle_name = ?, last_name = ?, profile_pic = ? WHERE user_id = ?" 
        : "UPDATE users SET first_name = ?, middle_name = ?, last_name = ? WHERE user_id = ?";
    let values = file ? [first_name, middle_name, last_name, file.filename, id] : [first_name, middle_name, last_name, id];

    db.query(sql, values, (err, result) => {
        if (err) return res.json({ status: "Error" });
        return res.json({ status: "Success", image: file ? file.filename : null });
    });
});

// ============================================
//        7. REPORTS & ANALYTICS
// ============================================

app.get('/api/reports/stats', (req, res) => {
    const sql = `
        SELECT 
            (SELECT COUNT(*) FROM time_logs) AS present_count,
            (SELECT SUM(TIMESTAMPDIFF(HOUR, STR_TO_DATE(time_in, '%H:%i:%s'), STR_TO_DATE(IFNULL(time_out, time_in), '%H:%i:%s'))) FROM time_logs) AS total_hours,
            (SELECT COUNT(*) FROM time_logs a JOIN users u ON a.user_id = u.user_id JOIN schedule s ON u.schedule_id = s.schedule_id WHERE a.time_in > s.time_in) AS total_late
    `;
    db.query(sql, (err, data) => {
        if(err) return res.json({Status: "Error"});
        const result = data[0];
        const total_logs = result.present_count || 1; 
        const lates = result.total_late || 0;
        return res.json({
            Status: "Success", 
            Result: { attendance_rate: 95, late_frequency: ((lates / total_logs) * 100).toFixed(1), total_hours: result.total_hours || 0 }
        });
    });
});

// ✅ KEPT: The updated dynamic logic so new users don't have 21 days absent
// ✅ FIXED: Now includes both Role 2 (Employees) and Role 3 (Users/Trainees)
// ✅ UPDATED: Now calculates `total_hours_all_time` for the Excel export
// app.get('/api/reports/details', (req, res) => {
//     const sql = `
//         SELECT 
//             u.user_id AS id, CONCAT(u.first_name, ' ', u.last_name) AS name, c.name AS category, 
//             u.profile_pic AS image, u.created_at, COUNT(a.log_id) as total_present,
//             SUM(IF(a.time_in > s.time_in, 1, 0)) as total_late,
//             (SELECT ROUND(SUM(TIMESTAMPDIFF(MINUTE, time_in, IFNULL(time_out, time_in))) / 60, 2) 
//              FROM time_logs 
//              WHERE user_id = u.user_id) AS total_hours_all_time
//         FROM users u
//         LEFT JOIN categories c ON u.category_id = c.category_id
//         LEFT JOIN time_logs a ON u.user_id = a.user_id AND MONTH(a.log_date) = MONTH(CURDATE()) AND YEAR(a.log_date) = YEAR(CURDATE())
//         LEFT JOIN schedule s ON u.schedule_id = s.schedule_id
//         WHERE u.role_id IN (2, 3) 
//         GROUP BY u.user_id
//     `;
//     db.query(sql, (err, result) => {
//         if(err) return res.json({Status: "Error", Error: err});
//         const today = new Date();
//         const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

//         const finalResult = result.map(emp => {
//             const present = emp.total_present || 0;
//             const createdDate = emp.created_at ? new Date(emp.created_at) : startOfMonth;
//             const startDate = createdDate > startOfMonth ? createdDate : startOfMonth;
            
//             const diffTime = Math.abs(today - startDate);
//             const elapsedDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
            
//             let expected_days = elapsedDays > 22 ? 22 : elapsedDays;
//             if (expected_days === 0) expected_days = 1; 
//             let absent = expected_days - present;
//             if (absent < 0) absent = 0; 

//             return {
//                 ...emp, 
//                 total_late: emp.total_late || 0, 
//                 total_absent: absent,
//                 total_hours_all_time: emp.total_hours_all_time || 0, // ✅ New Data Field
//                 attendance_percent: present > 0 ? Math.min(((present / expected_days) * 100), 100).toFixed(1) : 0
//             };
//         });
//         return res.json({Status: "Success", Result: finalResult});
//     });
// });

app.get('/api/reports/details', (req, res) => {
    const sql = `
        SELECT 
            u.user_id AS id, 
            CONCAT(u.first_name, ' ', u.last_name) AS name, 
            c.name AS category, 
            u.profile_pic AS image,  -- ✅ Matches frontend 'image' key
            u.created_at, 
            COUNT(a.log_id) as total_present,
            SUM(IF(a.time_in > s.time_in, 1, 0)) as total_late,
            (SELECT ROUND(SUM(TIMESTAMPDIFF(MINUTE, time_in, IFNULL(time_out, time_in))) / 60, 2) 
             FROM time_logs 
             WHERE user_id = u.user_id) AS total_hours_all_time
        FROM users u
        LEFT JOIN categories c ON u.category_id = c.category_id
        LEFT JOIN time_logs a ON u.user_id = a.user_id AND MONTH(a.log_date) = MONTH(CURDATE()) AND YEAR(a.log_date) = YEAR(CURDATE())
        LEFT JOIN schedule s ON u.schedule_id = s.schedule_id
        WHERE u.role_id IN (2, 3) 
        GROUP BY u.user_id
    `;
    db.query(sql, (err, result) => {
        if(err) return res.json({Status: "Error", Error: err});
        
        const today = new Date();
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

        const finalResult = result.map(emp => {
            const present = emp.total_present || 0;
            const createdDate = emp.created_at ? new Date(emp.created_at) : startOfMonth;
            const startDate = createdDate > startOfMonth ? createdDate : startOfMonth;
            
            const diffTime = Math.abs(today - startDate);
            const elapsedDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
            
            let expected_days = elapsedDays > 22 ? 22 : elapsedDays;
            if (expected_days === 0) expected_days = 1; 
            
            let absent = expected_days - present;
            if (absent < 0) absent = 0; 

            return {
                ...emp, 
                total_late: emp.total_late || 0, 
                total_absent: absent,
                total_hours_all_time: emp.total_hours_all_time || 0,
                attendance_percent: present > 0 ? Math.min(((present / expected_days) * 100), 100).toFixed(1) : 0,
                // ✅ This ensures the frontend gets a usable filename
                image: emp.image ? emp.image : null 
            };
        });
        return res.json({Status: "Success", Result: finalResult});
    });
});

app.get('/api/attendance-chart', (req, res) => {
    const type = req.query.type; 
    let interval = type === 'monthly' ? 30 : 7;
    const sql = `
        SELECT DATE_FORMAT(log_date, '%a %d') as name, COUNT(*) as days 
        FROM time_logs WHERE log_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
        GROUP BY log_date ORDER BY log_date ASC
    `;
    db.query(sql, [interval], (err, data) => {
        if (err) return res.json({ status: "Error" });
        return res.json({ status: "Success", data: data });
    });
});



// app.get('/api/reports/export-excel', (req, res) => {
//     const sql = `
//         SELECT 
//             CONCAT(u.first_name, ' ', u.last_name) AS full_name,
//             u.username,
//             a.log_date,
//             DATE_FORMAT(a.time_in, '%h:%i %p') as time_in,
//             DATE_FORMAT(a.time_out, '%h:%i %p') as time_out,
//             DATE_FORMAT(a.break_start, '%h:%i %p') as break_start,
//             DATE_FORMAT(a.break_end, '%h:%i %p') as break_end,
//             a.status
//         FROM time_logs a
//         JOIN users u ON a.user_id = u.user_id
//         ORDER BY u.first_name ASC, a.log_date DESC
//     `;

//     db.query(sql, async (err, results) => {
//         if (err) return res.status(500).json({ Status: "Error", message: err.message });

//         const workbook = new ExcelJS.Workbook();
        
//         // Grouping logic: Creates an object where keys are names and values are arrays of logs
//         const logsByUser = results.reduce((acc, log) => {
//             if (!acc[log.full_name]) acc[log.full_name] = [];
//             acc[log.full_name].push(log);
//             return acc;
//         }, {});

//         Object.keys(logsByUser).forEach(userName => {
//             const sheet = workbook.addWorksheet(userName.substring(0, 31));
            
//             sheet.addRow([`ATTENDANCE REPORT: ${userName}`]);
//             sheet.mergeCells('A1:G1');
//             sheet.getRow(1).font = { bold: true, size: 14 };
//             sheet.getRow(1).alignment = { horizontal: 'center' };

//             const headerRow = sheet.addRow(['Date', 'Username', 'Time In', 'Time Out', 'Break Start', 'Break End', 'Status']);
//             headerRow.font = { bold: true };

//             logsByUser[userName].forEach(log => {
//                 // Formatting the date safely
//                 const formattedDate = log.log_date instanceof Date 
//                     ? log.log_date.toISOString().split('T')[0] 
//                     : log.log_date;

//                 sheet.addRow([
//                     formattedDate,
//                     log.username,
//                     log.time_in || '--',
//                     log.time_out || '--',
//                     log.break_start || '--',
//                     log.break_end || '--',
//                     log.status || 'On-time'
//                 ]);
//             });

//             sheet.columns.forEach(column => { column.width = 20; });
//         });

//         res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
//         res.setHeader('Content-Disposition', 'attachment; filename=Employee_Individual_Reports.xlsx');

//         await workbook.xlsx.write(res);
//         res.end();
//     });
// });

// app.get('/api/reports/export-excel', (req, res) => {
//     // 1. Get filters from the request query (sent by window.location.href)
//     const { date, category, type } = req.query;

//     // 2. Build the Base SQL query
//     let sql = `
//         SELECT 
//             CONCAT(u.first_name, ' ', u.last_name) AS full_name,
//             u.username,
//             c.name AS category,
//             a.log_date,
//             DATE_FORMAT(a.time_in, '%h:%i %p') as time_in,
//             DATE_FORMAT(a.time_out, '%h:%i %p') as time_out,
//             DATE_FORMAT(a.break_start, '%h:%i %p') as break_start,
//             DATE_FORMAT(a.break_end, '%h:%i %p') as break_end,
//             a.status,
//             (TIMESTAMPDIFF(MINUTE, a.time_in, a.time_out) - 
//              IFNULL(TIMESTAMPDIFF(MINUTE, a.break_start, a.break_end), 0)) as net_minutes
//         FROM time_logs a
//         JOIN users u ON a.user_id = u.user_id
//         LEFT JOIN categories c ON u.category_id = c.category_id
//         WHERE 1=1 `; // 'WHERE 1=1' allows us to easily append AND clauses

//     const params = [];

//     // ✅ FILTER LOGIC: DATE RANGE
//     if (date && date !== "") {
//         sql += " AND a.log_date = ? ";
//         params.push(date);
//     } 
//     // ✅ FILTER LOGIC: REPORT TYPE (Monthly vs All Time)
//     else if (type === "Monthly Summary") {
//         sql += " AND MONTH(a.log_date) = MONTH(CURDATE()) AND YEAR(a.log_date) = YEAR(CURDATE()) ";
//     }

//     // ✅ FILTER LOGIC: CATEGORY
//     if (category && category !== "All Categories") {
//         sql += " AND c.name = ? ";
//         params.push(category);
//     }

//     sql += " ORDER BY u.first_name ASC, a.log_date DESC";

//     db.query(sql, params, async (err, results) => {
//         if (err) return res.status(500).json({ Status: "Error", message: err.message });

//         if (results.length === 0) {
//             return res.send("<script>alert('No records found for the selected filters.'); window.history.back();</script>");
//         }

//         const workbook = new ExcelJS.Workbook();
        
//         // Group logs by user
//         const logsByUser = results.reduce((acc, log) => {
//             if (!acc[log.full_name]) acc[log.full_name] = [];
//             acc[log.full_name].push(log);
//             return acc;
//         }, {});

//         Object.keys(logsByUser).forEach(userName => {
//             const userLogs = logsByUser[userName];
//             const userCategory = userLogs[0].category;
//             const sheet = workbook.addWorksheet(userName.substring(0, 31));
            
//             // Header
//             sheet.addRow([`ATTENDANCE REPORT: ${userName} (${userCategory})`]);
//             sheet.mergeCells('A1:G1');
//             sheet.getRow(1).font = { bold: true, size: 14 };
//             sheet.getRow(1).alignment = { horizontal: 'center' };

//             // Table Headers
//             const headerRow = sheet.addRow(['Date', 'Time In', 'Time Out', 'Break Start', 'Break End', 'Status', 'Daily Net Hours']);
//             headerRow.font = { bold: true };
//             headerRow.eachCell(cell => {
//                 cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0E0E0' } };
//                 cell.border = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} };
//             });

//             let totalMinutesRendered = 0;

//             userLogs.forEach(log => {
//                 const dailyMinutes = log.net_minutes > 0 ? log.net_minutes : 0;
//                 totalMinutesRendered += dailyMinutes;

//                 const hours = Math.floor(dailyMinutes / 60);
//                 const mins = dailyMinutes % 60;
//                 const dailyTotalStr = dailyMinutes > 0 ? `${hours}h ${mins}m` : "0h 0m";

//                 const row = sheet.addRow([
//                     log.log_date.toISOString().split('T')[0],
//                     log.time_in || '--',
//                     log.time_out || '--',
//                     log.break_start || '--',
//                     log.break_end || '--',
//                     log.status || 'On-time',
//                     dailyTotalStr
//                 ]);
//                 row.eachCell(cell => {
//                     cell.border = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} };
//                 });
//             });

//             // THE ALGORITHM FOOTER (OJT, S.A, SHS)
//             const studentCategories = ["On The Job Trainees", "Student Assistance", "Senior High School Immersion"];
//             if (studentCategories.includes(userCategory)) {
//                 sheet.addRow([]); 
//                 const totalHours = (totalMinutesRendered / 60).toFixed(2);
//                 const footerRow = sheet.addRow(['', '', '', '', '', 'TOTAL HOURS:', `${totalHours} hrs`]);
//                 footerRow.font = { bold: true, size: 12 };
                
//                 const totalCell = footerRow.getCell(7);
//                 totalCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFE0' } };
//                 totalCell.border = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} };
//             }

//             sheet.columns.forEach(column => { column.width = 22; });
//         });

//         res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
//         res.setHeader('Content-Disposition', `attachment; filename=Attendance_Report_${new Date().toISOString().split('T')[0]}.xlsx`);

//         await workbook.xlsx.write(res);
//         res.end();
//     });
// });



app.get('/api/reports/export-excel', (req, res) => {
    const { date, category, type } = req.query;

    // ✅ UPDATE: Added u.total_required_hours to the SELECT statement
    let sql = `
        SELECT 
            CONCAT(u.first_name, ' ', u.last_name) AS full_name,
            u.username,
            u.total_required_hours,
            c.name AS category,
            a.log_date,
            DATE_FORMAT(a.time_in, '%h:%i %p') as time_in,
            DATE_FORMAT(a.time_out, '%h:%i %p') as time_out,
            DATE_FORMAT(a.break_start, '%h:%i %p') as break_start,
            DATE_FORMAT(a.break_end, '%h:%i %p') as break_end,
            a.status,
            (TIMESTAMPDIFF(MINUTE, a.time_in, a.time_out) - 
             IFNULL(TIMESTAMPDIFF(MINUTE, a.break_start, a.break_end), 0)) as net_minutes
        FROM time_logs a
        JOIN users u ON a.user_id = u.user_id
        LEFT JOIN categories c ON u.category_id = c.category_id
        WHERE 1=1 `;

    const params = [];

    if (date && date !== "") {
        sql += " AND a.log_date = ? ";
        params.push(date);
    } 
    else if (type === "Monthly Summary") {
        sql += " AND MONTH(a.log_date) = MONTH(CURDATE()) AND YEAR(a.log_date) = YEAR(CURDATE()) ";
    }

    if (category && category !== "All Categories") {
        sql += " AND c.name = ? ";
        params.push(category);
    }

    sql += " ORDER BY u.first_name ASC, a.log_date DESC";

    db.query(sql, params, async (err, results) => {
        if (err) return res.status(500).json({ Status: "Error", message: err.message });
        if (results.length === 0) {
            return res.send("<script>alert('No records found.'); window.history.back();</script>");
        }

        const workbook = new ExcelJS.Workbook();
        
        const logsByUser = results.reduce((acc, log) => {
            if (!acc[log.full_name]) acc[log.full_name] = [];
            acc[log.full_name].push(log);
            return acc;
        }, {});

        Object.keys(logsByUser).forEach(userName => {
            const userLogs = logsByUser[userName];
            const userCategory = userLogs[0].category;
            const requiredGoal = userLogs[0].total_required_hours || 0; // ✅ Fetching the 500h goal
            const sheet = workbook.addWorksheet(userName.substring(0, 31));
            
            // Header
            sheet.addRow([`OJT PROGRESS REPORT: ${userName} (${userCategory})`]);
            sheet.mergeCells('A1:G1');
            sheet.getRow(1).font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
            sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } }; // Dark Header
            sheet.getRow(1).alignment = { horizontal: 'center' };

            // Table Headers
            const headerRow = sheet.addRow(['Date', 'Time In', 'Time Out', 'Break Start', 'Break End', 'Status', 'Net Hours']);
            headerRow.font = { bold: true };
            headerRow.eachCell(cell => {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
                cell.border = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} };
            });

            let totalMinutesRendered = 0;

            userLogs.forEach(log => {
                const dailyMinutes = log.net_minutes > 0 ? log.net_minutes : 0;
                totalMinutesRendered += dailyMinutes;

                const hours = Math.floor(dailyMinutes / 60);
                const mins = dailyMinutes % 60;
                const dailyTotalStr = `${hours}h ${mins}m`;

                const row = sheet.addRow([
                    log.log_date.toISOString().split('T')[0],
                    log.time_in || '--',
                    log.time_out || '--',
                    log.break_start || '--',
                    log.break_end || '--',
                    log.status || 'On-time',
                    dailyTotalStr
                ]);
                row.eachCell(cell => {
                    cell.border = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} };
                });
            });

            // ✅ PROGRESS SUMMARY SECTION
            sheet.addRow([]); // Spacer
            const totalHoursRendered = (totalMinutesRendered / 60).toFixed(2);
            const remainingHours = Math.max(0, requiredGoal - totalHoursRendered).toFixed(2);
            const completionRate = requiredGoal > 0 ? ((totalHoursRendered / requiredGoal) * 100).toFixed(1) : 0;

            // Summary Rows
            const row1 = sheet.addRow(['', '', '', '', '', 'REQUIRED GOAL:', `${requiredGoal} hrs`]);
            const row2 = sheet.addRow(['', '', '', '', '', 'TOTAL RENDERED:', `${totalHoursRendered} hrs`]);
            const row3 = sheet.addRow(['', '', '', '', '', 'REMAINING HOURS:', `${remainingHours} hrs`]);
            const row4 = sheet.addRow(['', '', '', '', '', 'COMPLETION %:', `${completionRate}%`]);

            // Styling Summary
            [row1, row2, row3, row4].forEach((row, index) => {
                row.font = { bold: true };
                const labelCell = row.getCell(6);
                const valueCell = row.getCell(7);
                
                labelCell.alignment = { horizontal: 'right' };
                valueCell.border = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} };
                
                // Color remaining hours red if hours are still needed
                if (index === 2) valueCell.font = { color: { argb: 'FFEF4444' }, bold: true };
                // Color completion green
                if (index === 3) valueCell.font = { color: { argb: 'FF10B981' }, bold: true };
            });

            sheet.columns.forEach(column => { column.width = 20; });
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=OJT_Report_${new Date().toISOString().split('T')[0]}.xlsx`);

        await workbook.xlsx.write(res);
        res.end();
    });
});



app.post('/api/reports/export-excel', (req, res) => {
    const { startDate, endDate, category, type } = req.body;

    let sql = `
        SELECT 
            CONCAT(u.first_name, ' ', u.last_name) AS full_name,
            u.username,
            u.total_required_hours,
            c.name AS category,
            a.log_date,
            DATE_FORMAT(a.time_in, '%h:%i %p') as time_in,
            DATE_FORMAT(a.time_out, '%h:%i %p') as time_out,
            DATE_FORMAT(a.break_start, '%h:%i %p') as break_start,
            DATE_FORMAT(a.break_end, '%h:%i %p') as break_end,
            a.status,
            (TIMESTAMPDIFF(MINUTE, a.time_in, a.time_out) - 
             IFNULL(TIMESTAMPDIFF(MINUTE, a.break_start, a.break_end), 0)) as net_minutes
        FROM time_logs a
        JOIN users u ON a.user_id = u.user_id
        LEFT JOIN categories c ON u.category_id = c.category_id
        WHERE 1=1 `;

    const params = [];

    if (startDate && endDate) {
        sql += " AND a.log_date BETWEEN ? AND ? ";
        params.push(startDate, endDate);
    } 
    else if (type === "Monthly Summary") {
        sql += " AND MONTH(a.log_date) = MONTH(CURDATE()) AND YEAR(a.log_date) = YEAR(CURDATE()) ";
    }

    if (category && category !== "All Categories") {
        sql += " AND c.name = ? ";
        params.push(category);
    }

    sql += " ORDER BY u.first_name ASC, a.log_date DESC";

    db.query(sql, params, async (err, results) => {
        if (err) return res.status(500).send("Database Error");
        if (results.length === 0) return res.status(404).send("No records found");

        try {
            const workbook = new ExcelJS.Workbook();
            
            // Grouping logs by user
            const logsByUser = results.reduce((acc, log) => {
                if (!acc[log.full_name]) acc[log.full_name] = [];
                acc[log.full_name].push(log);
                return acc;
            }, {});

            Object.keys(logsByUser).forEach(userName => {
                const userLogs = logsByUser[userName];
                const userCategory = userLogs[0].category;
                const requiredGoal = userLogs[0].total_required_hours || 0;
                
                // ✅ FIX 1: Clean sheet name (Excel hates special characters in tab names)
                const safeSheetName = userName.replace(/[*\\?:/[\]]/g, '').substring(0, 31);
                const sheet = workbook.addWorksheet(safeSheetName);

                // --- Header ---
                sheet.addRow([`OJT PROGRESS REPORT: ${userName} (${userCategory})`]);
                sheet.mergeCells('A1:G1');
                sheet.getRow(1).font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
                sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
                sheet.getRow(1).alignment = { horizontal: 'center' };

                // --- Table Headers ---
                const headerRow = sheet.addRow(['Date', 'Time In', 'Time Out', 'Break Start', 'Break End', 'Status', 'Net Hours']);
                headerRow.font = { bold: true };
                headerRow.eachCell(cell => {
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
                    cell.border = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} };
                });

                let totalMinutesRendered = 0;

                userLogs.forEach(log => {
                    const dailyMinutes = log.net_minutes > 0 ? log.net_minutes : 0;
                    totalMinutesRendered += dailyMinutes;

                    const hours = Math.floor(dailyMinutes / 60);
                    const mins = dailyMinutes % 60;
                    
                    // ✅ FIX 2: Ensure Date is handled safely
                    const formattedDate = log.log_date instanceof Date ? 
                        log.log_date.toISOString().split('T')[0] : log.log_date;

                    const row = sheet.addRow([
                        formattedDate,
                        log.time_in || '--',
                        log.time_out || '--',
                        log.break_start || '--',
                        log.break_end || '--',
                        log.status || 'On-time',
                        `${hours}h ${mins}m`
                    ]);
                    row.eachCell(cell => {
                        cell.border = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} };
                    });
                });

                // --- Progress Summary ---
                sheet.addRow([]);
                const totalHoursRendered = (totalMinutesRendered / 60).toFixed(2);
                const remainingBalance = Math.max(0, requiredGoal - totalHoursRendered).toFixed(2);
                const completionRate = requiredGoal > 0 ? ((totalHoursRendered / requiredGoal) * 100).toFixed(1) : 0;

                const summaryRows = [
                    ['', '', '', '', '', 'REQUIRED GOAL:', `${requiredGoal} hrs`],
                    ['', '', '', '', '', 'TOTAL RENDERED:', `${totalHoursRendered} hrs`],
                    ['', '', '', '', '', 'REMAINING HOURS:', `${remainingBalance} hrs`],
                    ['', '', '', '', '', 'COMPLETION %:', `${completionRate}%`]
                ];

                summaryRows.forEach((rowData, idx) => {
                    const row = sheet.addRow(rowData);
                    row.font = { bold: true };
                    const valueCell = row.getCell(7);
                    valueCell.border = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} };
                    if (idx === 2) valueCell.font = { color: { argb: 'FFEF4444' }, bold: true };
                    if (idx === 3) valueCell.font = { color: { argb: 'FF10B981' }, bold: true };
                });

                sheet.columns.forEach(col => col.width = 20);
            });

            // ✅ FIX 3: Buffer Response (The Anti-Corruption Method)
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=Attendance_Report.xlsx`);

            const buffer = await workbook.xlsx.writeBuffer();
            return res.status(200).send(buffer);

        } catch (err) {
            console.error("Workbook Error:", err);
            return res.status(500).send("Error generating Excel");
        }
    });
});

// --- START SERVER ---
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
    console.log("⭐⭐⭐ SERVER IS RUNNING MADE BY JACOB MALUPIT ⭐⭐⭐");
});
