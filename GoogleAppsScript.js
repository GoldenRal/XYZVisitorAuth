
/**
 * 🔐 XYZ OTP SYSTEM - Google Apps Script
 * ======================================
 * This script provides a backend-less OTP verification system using Twilio and Google Sheets.
 * It also acts as a Web App to receive visitor logs from the React Application.
 * 
 * INSTRUCTIONS TO INSTALL:
 * 1. Open your Google Sheet.
 * 2. Go to Extensions > Apps Script.
 * 3. Copy-paste this entire code into 'Code.gs'.
 * 4. Update the TWILIO CREDENTIALS below.
 * 
 * ⚠️ CRITICAL SETUP FOR REACT APP ACCESS:
 * 5. Deploy as Web App:
 *    - Click "Deploy" > "New deployment".
 *    - Select type: "Web app".
 *    - Execute as: "Me" (your account).
 *    - Who has access: "Anyone" (Required for the React app to post data without login).
 *    - Click "Deploy" and copy the Web App URL.
 *    - Paste this URL into 'constants.ts' in your React project (GOOGLE_SHEET_API_URL).
 *
 * ⚠️ ENABLE DRIVE API (For Export Feature):
 * 6. In the Apps Script Editor, click "Services" (+) on the left.
 * 7. Select "Drive API" from the list and click "Add".
 *    - This is required for creating and exporting the Excel file.
 */

// --- CONFIGURATION ---
const TWILIO_SID = 'ACXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX'; // Replace with your Twilio Account SID
const TWILIO_AUTH = 'your_auth_token_here';              // Replace with your Twilio Auth Token
const TWILIO_FROM = '+1234567890';                     // Replace with your Twilio Phone Number

// --- COLUMN MAPPING (Zero-indexed) ---
// A=0, B=1, C=2, D=3, E=4, F=5
const COL_PHONE = 0;    // A: Phone Number
const COL_HASH = 1;     // B: OTP Hash (Hidden)
const COL_SALT = 2;     // C: Salt
const COL_EXPIRY = 3;   // D: Expiry Timestamp
const COL_STATUS = 4;   // E: Status
const COL_VERIFIED_AT = 5; // F: Verification Time

// OTP Validity Duration (Minutes)
const OTP_VALIDITY_MINUTES = 5;

// --------------------------------------------------------------------------
// MENU CREATION
// --------------------------------------------------------------------------

function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('🔐 OTP System')
    .addItem('📨 Send OTP', 'sendOTP')
    .addItem('🔑 Verify OTP', 'verifyOTP')
    .addSeparator()
    .addItem('📥 Export Verified to Excel', 'exportVerifiedToExcel')
    .addItem('🧹 Clear Expired Rows', 'clearExpiredRows')
    .addToUi();
}

// --------------------------------------------------------------------------
// WEB APP HANDLER (Connects to React App)
// --------------------------------------------------------------------------

/**
 * Handles HTTP POST requests from the React App.
 * Maps incoming JSON visitor data to the sheet columns.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000); // Wait up to 10 seconds for concurrent access

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheets()[0]; // Default to the first sheet
    
    // Parse the incoming JSON body
    // content-type is usually text/plain or application/json, but e.postData.contents has the raw string
    const data = JSON.parse(e.postData.contents);
    
    // Construct the row based on our schema
    // We strictly define the order to match the sheet structure.
    // Existing: Phone (A), Hash (B), Salt (C), Expiry (D), Status (E), VerifiedAt (F)
    // New Apps Script Data: FirstName (G), LastName (H), Company (I), Source (J), IP (K), Lat (L), Lon (M)
    
    const timestamp = data.timestamp || new Date().toISOString();
    
    const row = [
      data.mobileNumber || "Unknown", // A: Phone
      "",                             // B: Hash (Empty for app-verified)
      "",                             // C: Salt
      "",                             // D: Expiry
      "Verified ✔",                  // E: Status (Auto-set to Verified for app entries)
      timestamp,                      // F: Verified At
      data.firstName || "",           // G
      data.lastName || "",            // H
      data.companyName || "",         // I
      data.sourceId || "",            // J
      data.ipAddress || "",           // K
      data.latitude || "",            // L
      data.longitude || ""            // M
    ];
    
    sheet.appendRow(row);
    
    // Return Success JSON
    // Note: If client uses 'no-cors', they won't see this response body, but the 200 OK status allows the request to complete.
    return ContentService
      .createTextOutput(JSON.stringify({ "status": "success", "row": sheet.getLastRow() }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    // Return Error JSON
    return ContentService
      .createTextOutput(JSON.stringify({ "status": "error", "message": err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } finally {
    lock.releaseLock();
  }
}

// --------------------------------------------------------------------------
// CORE FUNCTIONS
// --------------------------------------------------------------------------

function sendOTP() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const row = sheet.getActiveCell().getRow();
  
  // Basic validation: Check if header row
  if (row === 1) {
    SpreadsheetApp.getUi().alert('⚠️ Please select a row containing a phone number.');
    return;
  }

  // Get data from the row
  const dataRange = sheet.getRange(row, 1, 1, 6);
  const values = dataRange.getValues()[0];
  const phone = String(values[COL_PHONE]).trim();
  const currentStatus = values[COL_STATUS];
  const expiry = values[COL_EXPIRY];

  if (!phone) {
    SpreadsheetApp.getUi().alert('❌ No phone number found in column A.');
    return;
  }

  // Check if active OTP exists
  if (currentStatus === 'Pending' && expiry && new Date(expiry) > new Date()) {
    SpreadsheetApp.getUi().alert('⚠️ OTP already sent and active. Please wait for expiry.');
    return;
  }

  // Generate OTP (6-digits)
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  
  // Generate a unique salt (Timestamp)
  const salt = new Date().toISOString(); 
  
  // Calculate Expiry
  const expiryTime = new Date();
  expiryTime.setMinutes(expiryTime.getMinutes() + OTP_VALIDITY_MINUTES);

  // Secure Hash: SHA-256(OTP + Salt)
  const signature = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, otp + salt);
  const hash = Utilities.base64Encode(signature);

  try {
    // Send SMS via Twilio
    sendTwilioSMS(phone, otp);

    // Save Secure Data to Sheet
    sheet.getRange(row, COL_HASH + 1).setValue(hash);
    sheet.getRange(row, COL_SALT + 1).setValue(salt);
    sheet.getRange(row, COL_EXPIRY + 1).setValue(expiryTime.toISOString());
    sheet.getRange(row, COL_STATUS + 1).setValue('Pending');
    
    // Clear previous verification timestamp if strictly re-verifying
    sheet.getRange(row, COL_VERIFIED_AT + 1).clearContent();

    SpreadsheetApp.getUi().alert('✔ OTP Sent Successfully to ' + phone);

  } catch (e) {
    SpreadsheetApp.getUi().alert('❌ Error sending SMS: ' + e.message);
    Logger.log(e);
  }
}

function verifyOTP() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const row = sheet.getActiveCell().getRow();
  
  if (row === 1) {
    SpreadsheetApp.getUi().alert('⚠️ Select a visitor row first.');
    return;
  }

  const dataRange = sheet.getRange(row, 1, 1, 6);
  const values = dataRange.getValues()[0];
  const storedHash = values[COL_HASH];
  const salt = values[COL_SALT];
  const expiryStr = values[COL_EXPIRY];
  
  if (!storedHash || !salt || !expiryStr) {
    SpreadsheetApp.getUi().alert('❌ No pending OTP found for this row.');
    return;
  }

  // Check Expiry
  if (new Date() > new Date(expiryStr)) {
    sheet.getRange(row, COL_STATUS + 1).setValue('Expired ❌');
    SpreadsheetApp.getUi().alert('❌ OTP Expired. Please resend.');
    return;
  }

  // Prompt User
  const ui = SpreadsheetApp.getUi();
  const response = ui.prompt('🔑 Verify OTP', 'Enter the 6-digit code sent to user:', ui.ButtonSet.OK_CANCEL);

  if (response.getSelectedButton() == ui.Button.OK) {
    const inputOtp = response.getResponseText().trim();
    
    // Re-compute hash using stored Salt
    const signature = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, inputOtp + salt);
    const computedHash = Utilities.base64Encode(signature);

    if (computedHash === storedHash) {
      // SUCCESS
      const timestamp = new Date().toISOString();
      
      sheet.getRange(row, COL_STATUS + 1).setValue('Verified ✔');
      sheet.getRange(row, COL_VERIFIED_AT + 1).setValue(timestamp);
      
      // Cleanup sensitive data
      sheet.getRange(row, COL_HASH + 1).clearContent();
      sheet.getRange(row, COL_SALT + 1).clearContent();
      sheet.getRange(row, COL_EXPIRY + 1).clearContent();

      ui.alert('🎉 Verification Successful!');
    } else {
      ui.alert('❌ Invalid OTP. Please try again.');
    }
  }
}

function clearExpiredRows() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;

  const range = sheet.getRange(2, 1, lastRow - 1, 6);
  const values = range.getValues();
  const now = new Date();
  let count = 0;

  for (let i = 0; i < values.length; i++) {
    const expiryStr = values[i][COL_EXPIRY];
    const status = values[i][COL_STATUS];
    
    // Check if Pending AND Expired
    if (status === 'Pending' && expiryStr && new Date(expiryStr) < now) {
      const rowNum = i + 2; 
      sheet.getRange(rowNum, COL_STATUS + 1).setValue('Expired ❌');
      sheet.getRange(rowNum, COL_HASH + 1).clearContent();
      sheet.getRange(rowNum, COL_SALT + 1).clearContent();
      count++;
    }
  }

  SpreadsheetApp.getUi().alert(`🧹 Cleared ${count} expired records.`);
}

/**
 * Exports rows with "Verified ✔" status to a real XLSX file in Drive.
 * - Creates "OTP Exports" folder if missing.
 * - Saves file as Verified_Export_YYYY-MM-DD_HH-mm.xlsx
 * - Makes file public (Anyone with link)
 * - Shows Direct Download Link
 */
function exportVerifiedToExcel() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getActiveSheet();
  const data = sheet.getDataRange().getValues();
  
  // 1. Filter Data (Row 0 is header)
  const header = data[0];
  // Filter where Column E (index 4) is 'Verified ✔'
  const verifiedRows = data.slice(1).filter(row => row[COL_STATUS] === 'Verified ✔');

  if (verifiedRows.length === 0) {
    SpreadsheetApp.getUi().alert('⚠️ No verified records available to export.');
    return;
  }

  try {
    SpreadsheetApp.getUi().toast('Preparing Excel file...', 'Processing');

    // 2. Create Temporary Spreadsheet for formatting
    const tempSS = SpreadsheetApp.create("Verified Export Temp"); 
    const tempSheet = tempSS.getSheets()[0];
    tempSheet.setName("Verified Export"); // Name the sheet tab "Verified Export"
    
    // Combine header and verified rows
    const exportData = [header, ...verifiedRows];
    
    // Paste data into temp sheet
    tempSheet.getRange(1, 1, exportData.length, exportData[0].length).setValues(exportData);
    SpreadsheetApp.flush(); // Ensure data is written before export request

    // 3. Generate Filename: Verified_Export_YYYY-MM-DD_HH-mm.xlsx
    const now = new Date();
    const dateStr = Utilities.formatDate(now, Session.getScriptTimeZone(), "yyyy-MM-dd_HH-mm");
    const fileName = `Verified_Export_${dateStr}.xlsx`;

    // 4. Convert to XLSX Blob using Google Drive API (via UrlFetchApp)
    // We use the export URL of the temp spreadsheet
    const url = `https://docs.google.com/spreadsheets/d/${tempSS.getId()}/export?format=xlsx`;
    const token = ScriptApp.getOAuthToken();
    const response = UrlFetchApp.fetch(url, {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    const blob = response.getBlob().setName(fileName);

    // 5. Save to Drive Folder "OTP Exports"
    const folderName = "OTP Exports";
    const folders = DriveApp.getFoldersByName(folderName);
    let folder;
    
    if (folders.hasNext()) {
      folder = folders.next();
    } else {
      folder = DriveApp.createFolder(folderName);
    }

    const file = folder.createFile(blob);
    
    // 6. Make Publicly Shareable (View only)
    // This ensures the download link works for anyone with the link
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    // 7. Cleanup: Delete the temporary spreadsheet
    DriveApp.getFileById(tempSS.getId()).setTrashed(true);

    // 8. Generate Direct Download Link
    // file.getUrl() is the viewer. 
    // We construct a direct download link for better UX: https://drive.google.com/uc?export=download&id=FILE_ID
    const downloadUrl = `https://drive.google.com/uc?export=download&id=${file.getId()}`;
    const viewUrl = file.getUrl();

    // 9. Show Modal Dialog
    const htmlOutput = HtmlService
      .createHtmlOutput(
        `<div style="font-family:sans-serif; text-align:center; padding:15px;">
           <h2 style="color:#4CAF50; margin-top:0;">✅ Export Complete!</h2>
           <p>File saved in Drive folder: <b>${folderName}</b></p>
           <div style="margin: 25px 0;">
             <a href="${downloadUrl}" target="_blank" style="background-color:#4CAF50; color:white; padding: 12px 24px; text-decoration:none; border-radius:4px; font-weight:bold; font-size:14px; box-shadow: 0 2px 5px rgba(0,0,0,0.2);">
               ⬇️ Download Excel File
             </a>
           </div>
           <p><a href="${viewUrl}" target="_blank" style="color:#2196F3; text-decoration:none; font-size:12px;">View in Google Drive</a></p>
           <p style="margin-top:15px; font-size:11px; color:#666;">Filename: ${fileName}</p>
         </div>`
      )
      .setWidth(400)
      .setHeight(280);
    
    SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Export Result');

  } catch (e) {
    Logger.log(e);
    SpreadsheetApp.getUi().alert('❌ Error during export: ' + e.message);
  }
}

// --------------------------------------------------------------------------
// HELPER: Twilio SMS
// --------------------------------------------------------------------------

function sendTwilioSMS(to, code) {
  const url = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_SID}/Messages.json`;
  
  const payload = {
    "To": to,
    "From": TWILIO_FROM,
    "Body": `Your secure verification code is: ${code}. Valid for ${OTP_VALIDITY_MINUTES} minutes.`
  };

  const options = {
    "method": "post",
    "headers": {
      "Authorization": "Basic " + Utilities.base64Encode(TWILIO_SID + ":" + TWILIO_AUTH)
    },
    "payload": payload
  };

  // Perform request
  UrlFetchApp.fetch(url, options);
}
