import { readFileSync, writeFileSync, existsSync, createReadStream } from 'fs';
import { join } from 'path';
import { google } from 'googleapis';
import { CREDENTIALS_DIR } from '../utils/paths.js';
import { log } from '../ui/logger.js';
import { startSpinner, stopSpinner } from '../ui/spinner.js';

const TOKEN_PATH = join(CREDENTIALS_DIR, 'gdrive-token.json');
const SCOPES = ['https://www.googleapis.com/auth/drive.file'];

function createOAuth2Client(config) {
  if (!config.gdrive.clientId || !config.gdrive.clientSecret) {
    throw new Error(
      'Google Drive not configured. Run: devo config set gdrive.clientId <id> && devo config set gdrive.clientSecret <secret>'
    );
  }
  return new google.auth.OAuth2(
    config.gdrive.clientId,
    config.gdrive.clientSecret,
    'http://localhost:3333/callback'
  );
}

function loadToken() {
  if (!existsSync(TOKEN_PATH)) return null;
  try {
    return JSON.parse(readFileSync(TOKEN_PATH, 'utf-8'));
  } catch {
    return null;
  }
}

function saveToken(token) {
  writeFileSync(TOKEN_PATH, JSON.stringify(token, null, 2));
}

export async function authenticate(config) {
  const oauth2 = createOAuth2Client(config);
  const existing = loadToken();

  if (existing) {
    oauth2.setCredentials(existing);
    // refresh if expired
    if (existing.expiry_date && existing.expiry_date < Date.now()) {
      try {
        const { credentials } = await oauth2.refreshAccessToken();
        saveToken(credentials);
        oauth2.setCredentials(credentials);
      } catch {
        log.warn('Token expired, re-authentication needed');
        return authorizeInteractive(oauth2);
      }
    }
    return oauth2;
  }

  return authorizeInteractive(oauth2);
}

async function authorizeInteractive(oauth2) {
  const http = await import('http');
  const { URL } = await import('url');

  const authUrl = oauth2.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent',
  });

  log.info('Opening browser for Google Drive authorization...');
  log.blank();
  log.info(`If browser doesn't open, visit:`);
  log.info(authUrl);
  log.blank();

  // Try to open browser
  try {
    const { execa } = await import('execa');
    const platform = process.platform;
    const cmd = platform === 'darwin' ? 'open' : platform === 'win32' ? 'start' : 'xdg-open';
    await execa(cmd, [authUrl]);
  } catch {
    // User will manually visit URL
  }

  // Start local callback server
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      try {
        const url = new URL(req.url, 'http://localhost:3333');
        const code = url.searchParams.get('code');

        if (!code) {
          res.writeHead(400);
          res.end('Missing authorization code');
          return;
        }

        const { tokens } = await oauth2.getToken(code);
        oauth2.setCredentials(tokens);
        saveToken(tokens);

        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end('<html><body><h2>Devo CLI authorized!</h2><p>You can close this tab.</p></body></html>');

        server.close();
        resolve(oauth2);
      } catch (err) {
        res.writeHead(500);
        res.end('Authorization failed');
        server.close();
        reject(err);
      }
    });

    server.listen(3333, () => {
      log.dim('Waiting for authorization callback on port 3333...');
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        reject(new Error('Port 3333 is in use — close other applications and retry'));
      } else {
        reject(err);
      }
    });

    // Timeout after 2 minutes
    setTimeout(() => {
      server.close();
      reject(new Error('Authorization timed out (2 min)'));
    }, 120000);
  });
}

export async function uploadFile(config, filePath, fileName) {
  const oauth2 = await authenticate(config);
  const drive = google.drive({ version: 'v3', auth: oauth2 });

  if (!config.gdrive.folderId) {
    throw new Error('Google Drive folder not configured. Run: devo config set gdrive.folderId <id>');
  }

  startSpinner(`Uploading ${fileName}...`);

  try {
    // Upload file
    const res = await drive.files.create({
      requestBody: {
        name: fileName,
        parents: [config.gdrive.folderId],
      },
      media: {
        body: createReadStream(filePath),
        mimeType: 'application/vnd.android.package-archive',
      },
      fields: 'id,name,size,webViewLink,webContentLink',
    });

    const fileId = res.data.id;

    // Set sharing permission
    await drive.permissions.create({
      fileId,
      requestBody: {
        type: 'anyone',
        role: 'reader',
      },
    });

    // Get the shareable link
    const file = await drive.files.get({
      fileId,
      fields: 'webViewLink,webContentLink',
    });

    stopSpinner(true, `Uploaded ${fileName}`);

    return {
      fileId,
      fileName: res.data.name,
      downloadUrl: file.data.webContentLink || `https://drive.google.com/uc?id=${fileId}&export=download`,
      viewUrl: file.data.webViewLink,
    };
  } catch (err) {
    stopSpinner(false, 'Upload failed');
    throw err;
  }
}

export function isConfigured(config) {
  return !!(config.gdrive.clientId && config.gdrive.clientSecret && config.gdrive.folderId);
}

export function hasToken() {
  return existsSync(TOKEN_PATH);
}
