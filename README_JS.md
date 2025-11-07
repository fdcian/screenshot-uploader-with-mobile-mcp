# Mobile MCP Screenshot Upload to Google Drive - JavaScript Implementation

## Quick Start

### 1. Install Dependencies
```bash
npm install googleapis
```

### 2. Set Up Google Cloud
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create/select a project
3. Enable **Google Drive API**
4. Create a **Service Account** → Download JSON credentials
5. Share your Google Drive folder with the service account email

### 3. Get Folder ID
- Open your Google Drive folder
- Copy folder ID from URL: `https://drive.google.com/drive/folders/FOLDER_ID_HERE`

### 4. Configure
Set environment variables:
```bash
export GOOGLE_DRIVE_CREDENTIALS_PATH="./credentials/service-account.json"
export GOOGLE_DRIVE_FOLDER_ID="your-folder-id-here"
```

### 5. Use It!

**Option A: Command Line**
```bash
node cli.js screenshot.png \
  --credentials ./credentials/service-account.json \
  --folder-id YOUR_FOLDER_ID \
  --test-name my_test
```

**Option B: In Your Code**
```javascript
const GoogleDriveUploader = require('./upload_to_drive');

const uploader = new GoogleDriveUploader(
    './credentials/service-account.json',
    'your-folder-id'
);

// Upload screenshot
const fileId = await uploader.uploadScreenshot('/path/to/screenshot.png', 'test_name');
console.log(`Uploaded! File ID: ${fileId}`);
```

**Option C: Integrated with MCP**
```javascript
const { takeAndUploadScreenshot } = require('./mcp_integration');

// Takes screenshot and uploads automatically
const { localPath, driveFileId } = await takeAndUploadScreenshot(
    'device-id',
    'login_test'
);
```

## Files

- **`upload_to_drive.js`** - Main uploader class
- **`mcp_integration.js`** - Integration examples for Mobile MCP
- **`cli.js`** - Command-line interface
- **`package.json`** - Dependencies

## API Reference

### `GoogleDriveUploader`

```javascript
const uploader = new GoogleDriveUploader(credentialsPath, folderId);
```

**Methods:**

- `uploadFile(filePath, fileName)` - Upload any file
- `uploadScreenshot(screenshotPath, testName)` - Upload screenshot with auto-naming
- `uploadWithRetry(filePath, fileName, maxRetries)` - Upload with retry logic

**Example:**
```javascript
// Simple upload
const fileId = await uploader.uploadScreenshot('./screenshot.png', 'my_test');

// With retry
const fileId = await uploader.uploadWithRetry('./screenshot.png', 'my_test.png', 3);
```

## Security

1. **Never commit credentials** - Add to `.gitignore`:
   ```
   credentials/
   *.json
   ```

2. **Use environment variables** for sensitive data

3. **Limit service account permissions** to specific folder only

## Troubleshooting

**"Insufficient Permission"**
→ Check folder sharing settings, ensure service account email has access

**"API not enabled"**
→ Enable Google Drive API in Google Cloud Console

**"Invalid credentials"**
→ Verify JSON file path and format

## Example Workflow

```javascript
const { takeAndUploadScreenshot } = require('./mcp_integration');

async function runTest() {
    // Your test code...
    
    // Take screenshot and upload
    const { driveFileId } = await takeAndUploadScreenshot(
        'device-id',
        'login_test'
    );
    
    console.log(`Screenshot available at Drive ID: ${driveFileId}`);
}
```

