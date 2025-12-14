import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";

const s3 = new S3Client({ region: "us-east-2" });
const BUCKET = "small-cloud-ide-files";

export const handler = async (event) => {
  try {
    const list = await s3.send(
      new ListObjectsV2Command({
        Bucket: BUCKET
      })
    );

    const files = (list.Contents || []).map(obj => obj.Key);

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ files })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: err.message })
    };
  }
};