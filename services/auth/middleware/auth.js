
const jwt = require("jsonwebtoken");

function authenticate(event) {
    const headers = event.headers || {};

    const authHeader =
        headers.Authorization || headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return {
            error: {
                statusCode: 401,
                message: "Authentication token is required"
            }
        };
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        return {
            error: {
                statusCode: 401,
                message: "Authentication token is required"
            }
        };
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT_SECRET is not configured");
    }

    try {
        const decoded = jwt.verify(token, secret, {
            algorithms: ["HS256"]
        });

        if (!decoded.user_id || !decoded.role) {
            return {
                error: {
                    statusCode: 401,
                    message: "Invalid authentication token"
                }
            };
        }

        return {
            user: {
                user_id: decoded.user_id,
                role: decoded.role
            }
        };

    } catch (error) {
        return {
            error: {
                statusCode: 401,
                message: "Invalid or expired token"
            }
        };
    }
}

module.exports = { authenticate };
