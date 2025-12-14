import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import jwt from "jsonwebtoken";

const s3 = new S3Client({ region: "us-east-2" });
const BUCKET = "small-cloud-ide-files";

export const handler = async (event) => {
  try {    
    const body = JSON.parse(event.body || "{}");
    const filename = body.name || "";
    const authHeader = event.headers.authorization || "";
    const token = authHeader.slice("Bearer ".length);

    console.log("Headers:", event.headers);
    console.log("Raw Authorization:", event.headers?.authorization);

    if (token == "") {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Not logged in" })
      }
    }

    if (filename == "") { 
        return {
            statusCode: 400, 
            headers: { "Content-Type": "application/json" }, 
            body: JSON.stringify({ error: "Unnamed file" }) 
        };
    }

    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    const username = decodedToken.username;

    const code = body.code || "";
    const key = `${username}/${filename}.js`;    

    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: code,
        ContentType: "text/javascript"
      })
    );

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: `Saved ${key}` })
    };

  } catch (err) {
    return {
      statusCode: 500,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ error: err?.message || String(err) })
    };
  }
}