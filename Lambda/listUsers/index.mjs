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

    const query = `SELECT username FROM users;`;

    const res = await client.query(query);

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: res.rows
      })
    };
  } catch (err) {
    console.error("Database error:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Failed to list users",
        details: err.message
      })
    };
  } finally {
    await client.end();
  }
};
