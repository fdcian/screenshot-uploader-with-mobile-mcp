/**
 * Command-line interface for uploading screenshots to Google Drive
 * Usage: node cli.js <screenshot-path> [options]
 */

const GoogleDriveUploader = require('./upload_to_drive');
const path = require('path');

async function main() {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.log('Usage: node cli.js <screenshot-path> [options]');
        console.log('');
        console.log('Options:');
        console.log('  --credentials <path>    Path to service account JSON (required)');
        console.log('  --folder-id <id>        Google Drive folder ID (required)');
        console.log('  --test-name <name>      Test name for file naming (optional)');
        console.log('');
        console.log('Environment variables:');
        console.log('  GOOGLE_DRIVE_CREDENTIALS_PATH');
        console.log('  GOOGLE_DRIVE_FOLDER_ID');
        process.exit(1);
    }
    
    const screenshotPath = args[0];
    let credentialsPath = process.env.GOOGLE_DRIVE_CREDENTIALS_PATH;
    let folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
    let testName = null;
    
    // Parse arguments
    for (let i = 1; i < args.length; i++) {
        if (args[i] === '--credentials' && args[i + 1]) {
            credentialsPath = args[++i];
        } else if (args[i] === '--folder-id' && args[i + 1]) {
            folderId = args[++i];
        } else if (args[i] === '--test-name' && args[i + 1]) {
            testName = args[++i];
        }
    }
    
    // Validate required parameters
    if (!credentialsPath) {
        console.error('Error: --credentials or GOOGLE_DRIVE_CREDENTIALS_PATH is required');
        process.exit(1);
    }
    
    if (!folderId) {
        console.error('Error: --folder-id or GOOGLE_DRIVE_FOLDER_ID is required');
        process.exit(1);
    }
    
    if (!require('fs').existsSync(screenshotPath)) {
        console.error(`Error: Screenshot not found: ${screenshotPath}`);
        process.exit(1);
    }
    
    try {
        const uploader = new GoogleDriveUploader(credentialsPath, folderId);
        const fileId = await uploader.uploadScreenshot(screenshotPath, testName);
        
        if (fileId) {
            console.log(`\nSuccess! File uploaded with ID: ${fileId}`);
            process.exit(0);
        } else {
            console.error('Upload failed');
            process.exit(1);
        }
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
}

main();

