import pkg from 'pg';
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

    const { username, password } = JSON.parse(event.body);

    const existsQuery = `SELECT username FROM users WHERE username = $1;`;

    const query = `
      INSERT INTO users (username, password)
      VALUES ($1, $2);
    `;

    const existsRes = await client.query(existsQuery, [username]);
    if (existsRes.rows.length > 0) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          error: `User "${username}" already exists`
        })
      };
    }

    const values = [username, password];
    const res = await client.query(query, values);

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: `User "${username}" created`
      })
    };
  } catch (err) {
    console.error("Database error:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Failed to create user",
        details: err.message
      })
    };
  } finally {
    await client.end();
  }
};
