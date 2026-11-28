
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("./db");

function response(statusCode, body) {
    return {
        statusCode,
        headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "Content-Type,Authorization",
            "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
        },
        body: JSON.stringify(body)
    };
}

function getBody(event) {
    try {
        return typeof event.body === "string"
            ? JSON.parse(event.body)
            : event.body || {};
    } catch {
        return null;
    }
}

async function register(data) {
    const { name, email, password, role } = data;

    if (!name || !email || !password || !role) {
        return response(400, { error: "All fields are required" });
    }

    if (!["couple", "vendor"].includes(role)) {
        return response(400, { error: "Invalid user role" });
    }

    if (typeof password !== "string" || password.length < 8) {
        return response(400, {
            error: "Password must be at least 8 characters"
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    try {
        const existing = await pool.query(
            "SELECT user_id FROM users WHERE email = $1",
            [normalizedEmail]
        );

        if (existing.rows.length > 0) {
            return response(409, {
                error: "Email is already registered"
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `INSERT INTO users (name, email, password_hash, role)
             VALUES ($1, $2, $3, $4)
             RETURNING user_id, name, email, role`,
            [name.trim(), normalizedEmail, passwordHash, role]
        );

        return response(201, {
            message: "Registration successful",
            user: result.rows[0]
        });
    } catch (error) {
        console.error("Registration error:", error.message);

        if (error.code === "23505") {
            return response(409, {
                error: "Email is already registered"
            });
        }

        return response(500, { error: "Registration failed" });
    }
}

async function login(data) {
    const { email, password } = data;

    if (!email || !password) {
        return response(400, {
            error: "Email and password are required"
        });
    }

    try {
        const result = await pool.query(
            "SELECT user_id, name, email, password_hash, role FROM users WHERE email = $1",
            [email.trim().toLowerCase()]
        );

        if (result.rows.length === 0) {
            return response(401, {
                error: "Invalid email or password"
            });
        }

        const user = result.rows[0];

        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return response(401, {
                error: "Invalid email or password"
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not configured");
            return response(500, {
                error: "Authentication configuration error"
            });
        }

        const token = jwt.sign(
            {
                user_id: user.user_id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "24h",
                algorithm: "HS256"
            }
        );

        return response(200, {
            message: "Login successful",
            token,
            user: {
                user_id: user.user_id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Login error:", error.message);
        return response(500, { error: "Login failed" });
    }
}

exports.handler = async (event) => {
    const method = event.httpMethod;
    const path = event.path || "";

    if (method === "OPTIONS") {
        return response(200, { message: "OK" });
    }

    const data = getBody(event);

    if (data === null) {
        return response(400, { error: "Invalid JSON body" });
    }

    if (method === "POST" && path.endsWith("/register")) {
        return register(data);
    }

    if (method === "POST" && path.endsWith("/login")) {
        return login(data);
    }

    return response(404, { error: "Route not found" });
};
