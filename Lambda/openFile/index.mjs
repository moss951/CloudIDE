import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { Readable } from "stream";
import jwt from "jsonwebtoken";

const s3 = new S3Client({ region: "us-east-2" });
const BUCKET = "small-cloud-ide-files";

async function streamToString(stream) {
  return await new Promise((resolve, reject) => {
    const chunks = [];
    stream.on("data", (chunk) => chunks.push(chunk));
    stream.on("error", reject);
    stream.on("end", () => resolve(Buffer.concat(chunks).toString("utf-8")));
  });
}

export const handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const name = body.name || "";
    const authHeader = event.headers.authorization || "";
    const token = authHeader.slice("Bearer ".length);

    if (token == "") {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Not logged in" })
      }
    }

    if (name == "") {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Unnamed file or not logged in" })
      };
    }

    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    const username = decodedToken.username;

    const key = `${username}/${name}.js`;

    try {
      const result = await s3.send(
        new GetObjectCommand({
          Bucket: BUCKET,
          Key: key
        })
      );
  
      const code = await streamToString(result.Body);
  
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: key,
          code: code
        })
      };
    } catch (err) {
      return {
        statusCode: 404,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "File not found" })
      };
    }
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: err.message })
    };
  }
};