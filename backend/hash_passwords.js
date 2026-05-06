const mysql = require('mysql');
const bcrypt = require('bcrypt');

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "your_database_name"
});

db.connect((err) => {
    if (err) throw err;
    
    // 1. Fetch all users
    db.query("SELECT user_id, password_hash FROM users", async (err, results) => {
        for (let user of results) {
            // Check if it's already hashed (Bcrypt hashes start with $2)
            if (!user.password_hash.startsWith('$2')) {
                const saltRounds = 10;
                const newHash = await bcrypt.hash(user.password_hash, saltRounds);
                
                // 2. Update the record
                db.query("UPDATE users SET password_hash = ? WHERE user_id = ?", [newHash, user.user_id]);
                console.log(`Updated user ${user.user_id}`);
            }
        }
        console.log("Done!");
        db.end();
    });
});