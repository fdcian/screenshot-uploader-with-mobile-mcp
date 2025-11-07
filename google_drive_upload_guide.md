# Mobile MCP Screenshot Upload to Google Drive - Implementation Guide

## Overview
This guide explains how to automatically upload screenshots generated from mobile MCP testing to a shared Google Drive folder.

## Prerequisites
1. Google Cloud Project with Drive API enabled
2. Service Account credentials (JSON file)
3. Shared Google Drive folder with service account access
5. Python 3.7+ or Node.js 14+

## Step-by-Step Implementation

### Step 1: Set Up Google Cloud Project

1. **Create/Select a Google Cloud Project**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one

2. **Enable Google Drive API**
   - Navigate to "APIs & Services" > "Library"
   - Search for "Google Drive API"
   - Click "Enable"

3. **Create Service Account**
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "Service Account"
   - Fill in details and create
   - Click on the created service account
   - Go to "Keys" tab > "Add Key" > "Create new key" > Choose JSON
   - Download the JSON credentials file

4. **Share Google Drive Folder**
   - Create or select a Google Drive folder
   - Right-click > "Share"
   - Add the service account email (found in the JSON file as `client_email`)
   - Give it "Editor" permissions

### Step 2: Choose Implementation Approach

#### Option A: Python Implementation (Recommended)

**Install Dependencies:**
```bash
pip install google-api-python-client google-auth-httplib2 google-auth-oauthlib
```

**Create Upload Script (`upload_to_drive.py`):**
```python
import os
from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload
from googleapiclient.errors import HttpError

class GoogleDriveUploader:
    def __init__(self, credentials_path, folder_id):
        """
        Initialize Google Drive uploader
        
        Args:
            credentials_path: Path to service account JSON file
            folder_id: Google Drive folder ID (from URL)
        """
        self.SCOPES = ['https://www.googleapis.com/auth/drive.file']
        self.credentials = service_account.Credentials.from_service_account_file(
            credentials_path, scopes=self.SCOPES
        )
        self.service = build('drive', 'v3', credentials=self.credentials)
        self.folder_id = folder_id
    
    def upload_file(self, file_path, file_name=None):
        """
        Upload a file to Google Drive
        
        Args:
            file_path: Local path to the file
            file_name: Optional custom name for the file in Drive
        
        Returns:
            File ID if successful, None otherwise
        """
        try:
            if file_name is None:
                file_name = os.path.basename(file_path)
            
            file_metadata = {
                'name': file_name,
                'parents': [self.folder_id]
            }
            
            media = MediaFileUpload(file_path, resumable=True)
            
            file = self.service.files().create(
                body=file_metadata,
                media_body=media,
                fields='id'
            ).execute()
            
            print(f"File uploaded successfully: {file.get('id')}")
            return file.get('id')
            
        except HttpError as error:
            print(f"An error occurred: {error}")
            return None
    
    def upload_screenshot(self, screenshot_path, test_name=None, timestamp=None):
        """
        Upload screenshot with organized naming
        
        Args:
            screenshot_path: Path to screenshot file
            test_name: Name of the test (optional)
            timestamp: Timestamp string (optional)
        """
        import datetime
        
        if timestamp is None:
            timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
        
        base_name = os.path.basename(screenshot_path)
        name, ext = os.path.splitext(base_name)
        
        if test_name:
            file_name = f"{test_name}_{timestamp}{ext}"
        else:
            file_name = f"screenshot_{timestamp}{ext}"
        
        return self.upload_file(screenshot_path, file_name)
```

**Integration with Mobile MCP:**
```python
from upload_to_drive import GoogleDriveUploader
import os

# Initialize uploader
UPLOADER = GoogleDriveUploader(
    credentials_path='path/to/service-account-credentials.json',
    folder_id='your-folder-id-here'
)

def save_and_upload_screenshot(device, save_path, test_name=None):
    """
    Save screenshot and upload to Google Drive
    
    Args:
        device: Device identifier
        save_path: Local path to save screenshot
        test_name: Optional test name for file naming
    """
    # Save screenshot using MCP mobile tool
    # (This would be called via MCP, but shown here for reference)
    # mcp_mobile_save_screenshot(device=device, saveTo=save_path)
    
    # Upload to Google Drive
    if os.path.exists(save_path):
        file_id = UPLOADER.upload_screenshot(save_path, test_name)
        return file_id
    else:
        print(f"Screenshot not found at {save_path}")
        return None
```

#### Option B: Node.js Implementation

**Install Dependencies:**
```bash
npm install googleapis
```

**Create Upload Script (`uploadToDrive.js`):**
```javascript
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

class GoogleDriveUploader {
    constructor(credentialsPath, folderId) {
        this.folderId = folderId;
        this.auth = new google.auth.GoogleAuth({
            keyFile: credentialsPath,
            scopes: ['https://www.googleapis.com/auth/drive.file']
        });
        this.drive = null;
    }

    async initialize() {
        const authClient = await this.auth.getClient();
        this.drive = google.drive({ version: 'v3', auth: authClient });
    }

    async uploadFile(filePath, fileName = null) {
        try {
            if (!this.drive) {
                await this.initialize();
            }

            const name = fileName || path.basename(filePath);
            const fileMetadata = {
                name: name,
                parents: [this.folderId]
            };

            const media = {
                mimeType: 'image/png',
                body: fs.createReadStream(filePath)
            };

            const file = await this.drive.files.create({
                requestBody: fileMetadata,
                media: media,
                fields: 'id'
            });

            console.log(`File uploaded successfully: ${file.data.id}`);
            return file.data.id;
        } catch (error) {
            console.error('An error occurred:', error);
            return null;
        }
    }

    async uploadScreenshot(screenshotPath, testName = null) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const ext = path.extname(screenshotPath);
        const baseName = path.basename(screenshotPath, ext);
        
        const fileName = testName 
            ? `${testName}_${timestamp}${ext}`
            : `screenshot_${timestamp}${ext}`;

        return await this.uploadFile(screenshotPath, fileName);
    }
}

module.exports = GoogleDriveUploader;
```

### Step 3: Integration Patterns

#### Pattern 1: Wrapper Function
Create a wrapper that combines screenshot saving and uploading:

```python
def take_and_upload_screenshot(device, test_name=None):
    """Take screenshot and upload to Drive"""
    import tempfile
    import datetime
    
    # Generate temporary file path
    timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    temp_path = f"/tmp/screenshot_{timestamp}.png"
    
    # Save screenshot (via MCP)
    # mcp_mobile_save_screenshot(device=device, saveTo=temp_path)
    
    # Upload to Drive
    file_id = UPLOADER.upload_screenshot(temp_path, test_name)
    
    # Optionally clean up local file
    # os.remove(temp_path)
    
    return file_id
```

#### Pattern 2: Post-Processing Hook
Set up automatic upload after each screenshot:

```python
def auto_upload_hook(screenshot_path, metadata=None):
    """Hook function called after screenshot is saved"""
    test_name = metadata.get('test_name') if metadata else None
    return UPLOADER.upload_screenshot(screenshot_path, test_name)
```

#### Pattern 3: Batch Upload
Upload multiple screenshots at once:

```python
def upload_screenshot_batch(screenshot_paths, test_name=None):
    """Upload multiple screenshots"""
    uploaded_ids = []
    for path in screenshot_paths:
        file_id = UPLOADER.upload_screenshot(path, test_name)
        if file_id:
            uploaded_ids.append(file_id)
    return uploaded_ids
```

### Step 4: Configuration Management

**Create `config.json`:**
```json
{
    "google_drive": {
        "credentials_path": "./credentials/service-account.json",
        "folder_id": "your-folder-id-here",
        "auto_upload": true,
        "delete_after_upload": false
    }
}
```

**Load Configuration:**
```python
import json

with open('config.json', 'r') as f:
    config = json.load(f)

UPLOADER = GoogleDriveUploader(
    credentials_path=config['google_drive']['credentials_path'],
    folder_id=config['google_drive']['folder_id']
)
```

### Step 5: Error Handling & Logging

```python
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def upload_with_retry(uploader, file_path, max_retries=3):
    """Upload with retry logic"""
    for attempt in range(max_retries):
        try:
            file_id = uploader.upload_screenshot(file_path)
            if file_id:
                logger.info(f"Upload successful: {file_id}")
                return file_id
        except Exception as e:
            logger.warning(f"Upload attempt {attempt + 1} failed: {e}")
            if attempt < max_retries - 1:
                time.sleep(2 ** attempt)  # Exponential backoff
    logger.error(f"Failed to upload after {max_retries} attempts")
    return None
```

### Step 6: Environment Variables (Security Best Practice)

Instead of hardcoding paths, use environment variables:

```bash
export GOOGLE_DRIVE_CREDENTIALS_PATH="./credentials/service-account.json"
export GOOGLE_DRIVE_FOLDER_ID="your-folder-id"
```

```python
import os

UPLOADER = GoogleDriveUploader(
    credentials_path=os.getenv('GOOGLE_DRIVE_CREDENTIALS_PATH'),
    folder_id=os.getenv('GOOGLE_DRIVE_FOLDER_ID')
)
```

## Getting the Folder ID

The folder ID is in the Google Drive URL:
- URL format: `https://drive.google.com/drive/folders/FOLDER_ID_HERE`
- Extract the `FOLDER_ID_HERE` part

## Testing the Setup

1. **Test Credentials:**
```python
uploader = GoogleDriveUploader('credentials.json', 'folder-id')
test_file_id = uploader.upload_file('test.png', 'test_upload.png')
print(f"Test upload successful: {test_file_id}")
```

2. **Test with Screenshot:**
```python
# After taking a screenshot via MCP
file_id = uploader.upload_screenshot('/path/to/screenshot.png', 'test_run')
```

## Security Considerations

1. **Never commit credentials to version control**
   - Add `credentials.json` to `.gitignore`
   - Use environment variables or secret management

2. **Limit Service Account Permissions**
   - Only grant access to specific folder
   - Use principle of least privilege

3. **Rotate Credentials Periodically**
   - Regenerate service account keys regularly

## Troubleshooting

1. **"Insufficient Permission" Error**
   - Ensure service account email has access to the folder
   - Check folder sharing settings

2. **"API not enabled" Error**
   - Verify Google Drive API is enabled in Cloud Console

3. **"Invalid credentials" Error**
   - Check JSON file path and format
   - Verify service account key is valid

## Next Steps

1. Set up Google Cloud project and service account
2. Choose Python or Node.js implementation
3. Integrate upload function with your mobile MCP test workflow
4. Add error handling and logging
5. Test with a sample screenshot
6. Automate in your test pipeline

