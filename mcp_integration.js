/**
 * Integration example for Mobile MCP testing
 * Shows how to use GoogleDriveUploader with Mobile MCP screenshots
 */

const GoogleDriveUploader = require('./upload_to_drive');
const fs = require('fs');
const path = require('path');

// Configuration - Use environment variables in production!
const CREDENTIALS_PATH = process.env.GOOGLE_DRIVE_CREDENTIALS_PATH || './credentials/service-account.json';
const FOLDER_ID = process.env.GOOGLE_DRIVE_FOLDER_ID || '1zR6hV4gGGmofGCycAML2iWDK-r9IxzZL';

// Initialize uploader
const uploader = new GoogleDriveUploader(CREDENTIALS_PATH, FOLDER_ID);

/**
 * Take a screenshot using Mobile MCP and upload to Google Drive
 * 
 * @param {string} device - Device identifier for MCP mobile tool
 * @param {string} testName - Name of the test (for file naming)
 * @param {string} saveDir - Directory to save screenshot temporarily
 * @returns {Promise<{localPath: string, driveFileId: string}>}
 */
async function takeAndUploadScreenshot(device, testName = null, saveDir = '/tmp') {
    const timestamp = new Date().toISOString()
        .replace(/[:.]/g, '-')
        .replace('T', '_')
        .substring(0, 19);
    
    const screenshotPath = path.join(saveDir, `screenshot_${timestamp}.png`);
    
    // Ensure directory exists
    if (!fs.existsSync(saveDir)) {
        fs.mkdirSync(saveDir, { recursive: true });
    }
    
    // Take screenshot via MCP (pseudo-code - actual call depends on your MCP setup)
    // In actual implementation, you would call:
    // await mcpMobileSaveScreenshot({ device, saveTo: screenshotPath });
    
    // For demonstration, check if file exists
    if (!fs.existsSync(screenshotPath)) {
        console.warn(`Warning: Screenshot not found at ${screenshotPath}`);
        console.log('Note: In real usage, MCP would save the screenshot here');
        return { localPath: null, driveFileId: null };
    }
    
    // Upload to Google Drive
    try {
        const fileId = await uploader.uploadScreenshot(screenshotPath, testName);
        
        console.log('Screenshot uploaded successfully!');
        console.log(`  Local: ${screenshotPath}`);
        console.log(`  Drive ID: ${fileId}`);
        
        // Optionally delete local file after upload
        // fs.unlinkSync(screenshotPath);
        
        return { localPath: screenshotPath, driveFileId: fileId };
    } catch (error) {
        console.error('Failed to upload screenshot:', error.message);
        return { localPath: screenshotPath, driveFileId: null };
    }
}

/**
 * Upload an existing screenshot file to Google Drive
 * 
 * @param {string} screenshotPath - Path to existing screenshot
 * @param {string} testName - Optional test name
 * @returns {Promise<string>} File ID if successful
 */
async function uploadExistingScreenshot(screenshotPath, testName = null) {
    if (!fs.existsSync(screenshotPath)) {
        throw new Error(`Screenshot not found at ${screenshotPath}`);
    }
    
    return await uploader.uploadScreenshot(screenshotPath, testName);
}

/**
 * Upload multiple screenshots in batch
 * 
 * @param {string[]} screenshotPaths - Array of screenshot paths
 * @param {string} testName - Optional test name
 * @returns {Promise<string[]>} Array of file IDs
 */
async function uploadScreenshotBatch(screenshotPaths, testName = null) {
    const uploadedIds = [];
    
    for (const screenshotPath of screenshotPaths) {
        try {
            const fileId = await uploader.uploadScreenshot(screenshotPath, testName);
            if (fileId) {
                uploadedIds.push(fileId);
            }
        } catch (error) {
            console.error(`Failed to upload ${screenshotPath}:`, error.message);
        }
    }
    
    return uploadedIds;
}

module.exports = {
    takeAndUploadScreenshot,
    uploadExistingScreenshot,
    uploadScreenshotBatch,
    uploader
};

// Example usage
if (require.main === module) {
    (async () => {
        try {
            // Example 1: Upload existing screenshot
            const driveId = await uploadExistingScreenshot(
                './screenshot.png',
                'test_run_001'
            );
            console.log(`Uploaded with ID: ${driveId}`);
            
            // Example 2: Take and upload (requires MCP integration)
            // const { localPath, driveFileId } = await takeAndUploadScreenshot(
            //     'device-id',
            //     'login_test'
            // );
            
        } catch (error) {
            console.error('Error:', error.message);
            process.exit(1);
        }
    })();
}

