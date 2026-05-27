import nodemailer from "nodemailer";

export const sendMail = async (to, subject, body) => {
  try {
    const { MAIL_TRAP_USER, MAIL_TRAP_PASS, MAIL_TRAP_HOST, MAIL_TRAP_PORT } = process.env;

    // Run simulation if credentials are empty or set to mock defaults
    if (!MAIL_TRAP_USER || !MAIL_TRAP_PASS || MAIL_TRAP_USER === "mock_user" || MAIL_TRAP_USER.trim() === "") {
      console.log("-----------------------------------------------------------------");
      console.log(`✉️  [MAIL SIMULATION (DEV)] Sending message to: ${to}`);
      console.log(`✉️  [MAIL SUBJECT] ${subject}`);
      console.log(`✉️  [MAIL BODY]\n${body}`);
      console.log("-----------------------------------------------------------------");
      return;
    }

    const transporter = nodemailer.createTransport({
      host: MAIL_TRAP_HOST || "sandbox.smtp.mailtrap.io",
      port: parseInt(MAIL_TRAP_PORT) || 2525,
      secure: false,
      auth: {
        user: MAIL_TRAP_USER,
        pass: MAIL_TRAP_PASS,
      },
    });

    await transporter.sendMail({
      from: '"Ticket Pilot AI" <hello@ticketpilot.co>',
      to,
      subject,
      text: body,
    });
    console.log(`✅ [MAIL SUCCESS] Email sent successfully to ${to}`);
  } catch (error) {
    console.error(`❌ [MAIL ERROR] Failed to send email to ${to}:`, error.message);
    // Suppress error so background queues/triage processes don't stall
  }
};
