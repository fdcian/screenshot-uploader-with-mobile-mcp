# Quick Reference - Your Configuration

## ✅ Already Configured

- **Folder ID**: `1zR6hV4gGGmofGCycAML2iWDK-r9IxzZL`
- **Folder URL**: https://drive.google.com/drive/folders/1zR6hV4gGGmofGCycAML2iWDK-r9IxzZL

## 🔑 What You Need

1. **Service Account JSON File**
   - Download from Google Cloud Console
   - Save as: `./credentials/service-account.json`
   - Share the folder with the `client_email` from this file

## 📝 Environment Variables

```bash
export GOOGLE_DRIVE_CREDENTIALS_PATH="./credentials/service-account.json"
export GOOGLE_DRIVE_FOLDER_ID="1zR6hV4gGGmofGCycAML2iWDK-r9IxzZL"
```

## 🚀 Usage Example

```javascript
const { uploadExistingScreenshot } = require('./mcp_integration');

// Upload screenshot
const fileId = await uploadExistingScreenshot(
    '/path/to/screenshot.png',
    'test_name'
);
```

## 📚 Full Setup Instructions

See `SETUP.md` for detailed step-by-step instructions.

