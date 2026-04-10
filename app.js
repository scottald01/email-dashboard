const express = require("express");
const nodemailer = require("nodemailer");
const multer = require("multer");
require("dotenv").config();

const app = express();
const upload = multer({ dest: "uploads/" });

app.use(express.urlencoded({ extended: true }));

// Email transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Dashboard page
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
<title>Email Dashboard</title>

<style>
body {
  font-family: Arial;
  background: #f4f6f9;
  padding: 30px;
}

.container {
  background: white;
  padding: 20px;
  max-width: 600px;
  margin: auto;
  border-radius: 10px;
}

input, textarea, select {
  width: 100%;
  padding: 10px;
  margin-top: 10px;
}

button {
  background: #007bff;
  color: white;
  padding: 12px;
  border: none;
  margin-top: 15px;
  width: 100%;
  cursor: pointer;
}
</style>
</head>

<body>

<div class="container">

<h2>Email Customization Panel</h2>

<form action="/send-email" method="POST" enctype="multipart/form-data">

<label>Recipient Email</label>
<input type="email" name="recipient" required>

<label>Subject</label>
<input type="text" name="subject" required>

<label>Message</label>
<textarea name="message" rows="4"></textarea>

<label>Status</label>
<select name="status">
<option>Pending</option>
<option>Processing</option>
<option>Completed</option>
</select>

<label>Manual Note / Terms and Conditions</label>
<textarea name="manualNote" rows="4"></textarea>

<label>Attachment</label>
<input type="file" name="attachment">

<button type="submit">
Send Email
</button>

</form>

</div>

</body>
</html>
`);
});

// Send email
app.post("/send-email", upload.single("attachment"), async (req, res) => {
  try {
    const {
      recipient,
      subject,
      message,
      status,
      manualNote
    } = req.body;

    const fullMessage = `
${message}

--------------------------------
Status: ${status}

Terms and Conditions:
${manualNote}
`;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: recipient,
      subject: subject,
      text: fullMessage,
      attachments: req.file
        ? [
            {
              filename: req.file.originalname,
              path: req.file.path
            }
          ]
        : []
    };

    await transporter.sendMail(mailOptions);

    res.send("Email sent successfully");
  } catch (error) {
    console.error(error);
    res.status(500).send("Failed to send email");
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
