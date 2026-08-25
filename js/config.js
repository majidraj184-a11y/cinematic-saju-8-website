/* =========================================================================
   CINEMATIC_SAJU_8 — Site configuration
   Edit the values below to connect real integrations. No code elsewhere
   in the project needs to change.
   ========================================================================= */

window.SITE_CONFIG = {
  // Business contact details
  whatsappNumber: "919913708583",       // digits only, country code first
  phoneNumber: "+919913708583",
  instagramUrl: "https://www.instagram.com/cinematic_saju_8/",
  enquiryEmail: "rathodsajid528@gmail.com",

  // ---------------------------------------------------------------------
  // GOOGLE SHEET LEAD CAPTURE
  // ---------------------------------------------------------------------
  // 1. Open the Google Sheet under mhdevelopers2111@gmail.com that will
  //    collect enquiries.
  // 2. Go to Extensions -> Apps Script, and paste a script that reads the
  //    posted JSON (Timestamp, Name, Phone, Email, EventType, EventDate,
  //    Location, Message) and appends it as a new row with
  //    SpreadsheetApp.getActiveSheet().appendRow([...]).
  // 3. Deploy it as a Web App ("Execute as: Me", "Who has access: Anyone"),
  //    then paste the deployment URL below between the quotes.
  // 4. Once GOOGLE_SCRIPT_URL is filled in, the booking form on
  //    contact.html will automatically start sending real submissions
  //    to that sheet. Until then, the form clearly tells visitors the
  //    online form isn't connected yet and offers WhatsApp / Email / Call
  //    as working alternatives, so no enquiry is ever silently lost.
  googleScriptUrl: "" // <-- PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL HERE
};
