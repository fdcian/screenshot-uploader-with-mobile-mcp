/**
 * Google Drive Uploader for Mobile MCP Screenshots
 * Automatically uploads screenshots to a shared Google Drive folder
 */

const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

class GoogleDriveUploader {
    constructor(credentialsPath, folderId) {
        this.folderId = folderId;
        this.credentialsPath = credentialsPath;
        this.drive = null;
        this.auth = null;
    }

    async initialize() {
        try {
            this.auth = new google.auth.GoogleAuth({
                keyFile: this.credentialsPath,
                scopes: ['https://www.googleapis.com/auth/drive.file']
            });
            
            const authClient = await this.auth.getClient();
            this.drive = google.drive({ version: 'v3', auth: authClient });
            
            console.log(`Google Drive uploader initialized for folder: ${this.folderId}`);
        } catch (error) {
            throw new Error(`Failed to initialize Google Drive client: ${error.message}`);
        }
    }

    async uploadFile(filePath, fileName = null) {
        if (!this.drive) {
            await this.initialize();
        }

        if (!fs.existsSync(filePath)) {
            throw new Error(`File not found: ${filePath}`);
        }

        try {
            const name = fileName || path.basename(filePath);
            const fileMetadata = {
                name: name,
                parents: [this.folderId]
            };

            const media = {
                mimeType: this.getMimeType(filePath),
                body: fs.createReadStream(filePath)
            };

            console.log(`Uploading ${name} to Google Drive...`);
            
            const file = await this.drive.files.create({
                requestBody: fileMetadata,
                media: media,
                fields: 'id, webViewLink'
            });

            const fileId = file.data.id;
            const webLink = file.data.webViewLink || 'N/A';
            
            console.log(`✓ Upload successful! File ID: ${fileId}`);
            console.log(`  View at: ${webLink}`);
            
            return fileId;
        } catch (error) {
            console.error('An error occurred during upload:', error.message);
            throw error;
        }
    }

    async uploadScreenshot(screenshotPath, testName = null) {
        const timestamp = new Date().toISOString()
            .replace(/[:.]/g, '-')
            .replace('T', '_')
            .substring(0, 19);
        
        const ext = path.extname(screenshotPath);
        const baseName = path.basename(screenshotPath, ext);
        
        const fileName = testName 
            ? `${testName}_${timestamp}${ext}`
            : `screenshot_${timestamp}${ext}`;

        return await this.uploadFile(screenshotPath, fileName);
    }

    async uploadWithRetry(filePath, fileName = null, maxRetries = 3) {
        for (let attempt = 0; attempt < maxRetries; attempt++) {
            try {
                const fileId = await this.uploadFile(filePath, fileName);
                return fileId;
            } catch (error) {
                console.warn(`Upload attempt ${attempt + 1} failed: ${error.message}`);
                
                if (attempt < maxRetries - 1) {
                    const waitTime = Math.pow(2, attempt) * 1000; // Exponential backoff in ms
                    console.log(`Retrying in ${waitTime / 1000} seconds...`);
                    await this.sleep(waitTime);
                }
            }
        }
        
        throw new Error(`Failed to upload after ${maxRetries} attempts`);
    }

    getMimeType(filePath) {
        const ext = path.extname(filePath).toLowerCase();
        const mimeTypes = {
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.gif': 'image/gif',
            '.webp': 'image/webp'
        };
        return mimeTypes[ext] || 'application/octet-stream';
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = GoogleDriveUploader;

