
require("dotenv").config();

const pool = require("./services/tasks/db");

async function checkTables() {
    try {
        const result = await pool.query(
            "SELECT table_name FROM information_schema.tables WHERE table_schema = $1 ORDER BY table_name",
            ["public"]
        );

        console.table(result.rows);
    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await pool.end();
    }
}

checkTables();
