# Setup Instructions - Google Drive Screenshot Upload

## ✅ Folder ID (Already Set!)

Your Google Drive folder ID is: **`1zR6hV4gGGmofGCycAML2iWDK-r9IxzZL`**

This is already configured in the code. You just need to set up the credentials.

## 🔑 What You Need to Do Next

### Step 1: Set Up Google Cloud Project (One-Time Setup)

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Sign in with your Google account

2. **Create or Select a Project**
   - Click the project dropdown at the top
   - Click "New Project" or select an existing one
   - Note the project name

3. **Enable Google Drive API**
   - Go to "APIs & Services" > "Library"
   - Search for "Google Drive API"
   - Click on it and press "Enable"

4. **Create Service Account**
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "Service Account"
   - Fill in:
     - Service account name: `mobile-mcp-uploader` (or any name)
     - Service account ID: auto-generated
     - Click "Create and Continue"
   - Skip optional steps, click "Done"

5. **Create and Download Key**
   - Click on the service account you just created
   - Go to "Keys" tab
   - Click "Add Key" > "Create new key"
   - Choose "JSON" format
   - Click "Create" - this downloads the JSON file
   - **Save this file securely!** (e.g., `./credentials/service-account.json`)

6. **Share Google Drive Folder with Service Account**
   - Open the JSON file you downloaded
   - Find the `client_email` field (looks like: `something@project-id.iam.gserviceaccount.com`)
   - Go to your Google Drive folder: https://drive.google.com/drive/folders/1zR6hV4gGGmofGCycAML2iWDK-r9IxzZL
   - Right-click the folder > "Share"
   - Paste the `client_email` address
   - Give it "Editor" permissions
   - Click "Send"

### Step 2: Configure Your Project

**Option A: Environment Variable (Recommended)**
```bash
export GOOGLE_DRIVE_CREDENTIALS_PATH="./credentials/service-account.json"
export GOOGLE_DRIVE_FOLDER_ID="1zR6hV4gGGmofGCycAML2iWDK-r9IxzZL"
```

**Option B: Direct in Code**
The folder ID is already set in `mcp_integration.js`. Just make sure your credentials path is correct.

### Step 3: Test It!

```bash
# Install dependencies
npm install

# Test upload (replace with actual screenshot path)
node cli.js ./test-screenshot.png \
  --credentials ./credentials/service-account.json \
  --folder-id 1zR6hV4gGGmofGCycAML2iWDK-r9IxzZL \
  --test-name test_run
```

## 📋 Summary of Values

| Setting | Value |
|---------|-------|
| **Folder ID** | `1zR6hV4gGGmofGCycAML2iWDK-r9IxzZL` ✅ Already set |
| **Folder URL** | https://drive.google.com/drive/folders/1zR6hV4gGGmofGCycAML2iWDK-r9IxzZL |
| **Credentials Path** | `./credentials/service-account.json` (you need to download this) |
| **Service Account Email** | Found in downloaded JSON file (share folder with this email) |

## 🚀 Quick Usage

Once credentials are set up:

```javascript
const { uploadExistingScreenshot } = require('./mcp_integration');

// Upload a screenshot
const fileId = await uploadExistingScreenshot(
    '/path/to/screenshot.png',
    'my_test_name'
);
```

## ⚠️ Security Reminder

- **Never commit** the `service-account.json` file to git
- It's already in `.gitignore`
- Use environment variables for production

