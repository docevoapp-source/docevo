import { readFileSync, createReadStream, statSync } from 'fs';
import { basename } from 'path';
import { startSpinner, stopSpinner } from '../ui/spinner.js';

export async function uploadFile(config, filePath, fileName) {
  if (!config.s3.bucket || !config.s3.region) {
    throw new Error('S3 not configured. Run: devo config set s3.bucket <name> && devo config set s3.region <region>');
  }

  let S3Client, PutObjectCommand, GetObjectCommand;
  let getSignedUrl;

  try {
    const s3Mod = await import('@aws-sdk/client-s3');
    const presignerMod = await import('@aws-sdk/s3-request-presigner');
    S3Client = s3Mod.S3Client;
    PutObjectCommand = s3Mod.PutObjectCommand;
    GetObjectCommand = s3Mod.GetObjectCommand;
    getSignedUrl = presignerMod.getSignedUrl;
  } catch {
    throw new Error('AWS SDK not installed. Run: cd devo-cli && npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner');
  }

  const client = new S3Client({ region: config.s3.region });
  const key = `${config.s3.prefix}${fileName}`;
  const fileBody = readFileSync(filePath);
  const fileSize = statSync(filePath).size;

  startSpinner(`Uploading ${fileName} to S3...`);

  try {
    await client.send(
      new PutObjectCommand({
        Bucket: config.s3.bucket,
        Key: key,
        Body: fileBody,
        ContentType: 'application/vnd.android.package-archive',
        ContentDisposition: `attachment; filename="${fileName}"`,
      })
    );

    // Generate pre-signed download URL
    const downloadUrl = await getSignedUrl(
      client,
      new GetObjectCommand({
        Bucket: config.s3.bucket,
        Key: key,
      }),
      { expiresIn: config.s3.urlExpiry || 604800 }
    );

    stopSpinner(true, `Uploaded to s3://${config.s3.bucket}/${key}`);

    return {
      bucket: config.s3.bucket,
      key,
      downloadUrl,
      size: fileSize,
    };
  } catch (err) {
    stopSpinner(false, 'S3 upload failed');
    throw err;
  }
}

export function isConfigured(config) {
  return !!(config.s3.bucket && config.s3.region);
}
