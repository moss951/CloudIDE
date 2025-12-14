export const handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const code = body.code || "";

    let output = "";

    const consoleSandbox = {
      log: (...args) => {
        output += args.join(" ") + "\n";
      }
    };

    // Safely run user code
    const fn = new Function("console", code);
    fn(consoleSandbox);

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ output })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ error: err.toString() })
    };
  }
};