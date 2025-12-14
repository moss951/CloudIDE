import pkg from 'pg';
import jwt from 'jsonwebtoken';
const { Client } = pkg;

export const handler = async (event) => {
  const client = new Client({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: 5432,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    await client.connect();

    const query = `SELECT username FROM users WHERE username=$1 AND password=$2;`;

    const { username, password } = JSON.parse(event.body);
    const values = [username, password];
    const res = await client.query(query, values);

    if (res.rows.length === 0) {
        return {
            statusCode: 401,
            body: JSON.stringify({
                error: "Invalid username or password"
            })
        };
    }

    const user = res.rows[0];
    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: `Successfully logged in as ${username}`,
        username: username,
        success: true,
        token: token
      })
    };
  } catch (err) {
    console.error("Database error:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Failed to login",
        details: err.message
      })
    };
  } finally {
    await client.end();
  }
};
