require("dotenv").config();

const pool = require("./services/tasks/db");

async function main() {
    try {
        const result = await pool.query(
            `INSERT INTO wedding (owner_id, wedding_name, wedding_date)
             VALUES ($1, $2, $3)
             RETURNING wedding_id, owner_id, wedding_name, wedding_date`,
            [2, "Temporary Task Service Test", "2027-06-01"]
        );

        console.table(result.rows);
    } catch (error) {
        console.error("Database error:", error.message);
    } finally {
        await pool.end();
    }
}

main();
