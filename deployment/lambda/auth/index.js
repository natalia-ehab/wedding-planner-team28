// Ensure the Lambda package contains its handler, authentication logic, database connection, and required dependencies
const authController = require("./authController");
exports.handler = authController.handler;