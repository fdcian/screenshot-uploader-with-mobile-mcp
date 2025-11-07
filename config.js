/**
 * Configuration file for Google Drive upload
 * Update these values or use environment variables
 */

module.exports = {
    // Google Drive Folder ID (from URL: https://drive.google.com/drive/folders/FOLDER_ID)
    FOLDER_ID: '1zR6hV4gGGmofGCycAML2iWDK-r9IxzZL',
    
    // Path to service account JSON credentials file
    // You need to download this from Google Cloud Console
    CREDENTIALS_PATH: process.env.GOOGLE_DRIVE_CREDENTIALS_PATH || './credentials/service-account.json',
    
    // Optional: Default test name prefix
    DEFAULT_TEST_NAME: null,
    
    // Optional: Delete local screenshot after upload
    DELETE_AFTER_UPLOAD: false
};

