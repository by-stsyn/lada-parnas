import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import nodemailer from "npm:nodemailer@6.9.13";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

// СПИСОК ПОЧТ ДЛЯ УВЕДОМЛЕНИЙ
const NOTIFICATION_EMAILS =[
  "call@terravto.ru",
  "a.bliznyukov@terravto.ru"
];

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { name, phone, carTitle, formType, source, utmMedium, utmCampaign, utmTerm } = body;

    if (!phone) {
      return new Response(JSON.stringify({ error: "Phone is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const now = new Date().toLocaleString("ru-RU", { timeZone: "Europe/Moscow" });
    const emailSubject = `Новая заявка — Лада Парнас${carTitle ? ` (${carTitle})` : ""}`;
    const emailBody = `
Новая заявка с лендинга Лада Парнас

Имя: ${name || "Не указано"}
Телефон: ${phone}
Модель: ${carTitle || "Не выбран"}
Форма: ${formType || "—"}
Источник: ${source || "—"}
UTM Medium: ${utmMedium || "—"}
UTM Campaign: ${utmCampaign || "—"}
UTM Term: ${utmTerm || "—"}
Дата/время: ${now} (МСК)
    `.trim();

    const gmailUser = Deno.env.get("GMAIL_USER");
    const gmailPass = Deno.env.get("GMAIL_APP_PASSWORD");

    if (gmailUser && gmailPass) {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      });

      await transporter.sendMail({
        from: `"Лада Парнас" <${gmailUser}>`,
        to: NOTIFICATION_EMAILS.join(", "),
        subject: emailSubject,
        text: emailBody,
      });
      console.log("Email sent!");
    } else {
      console.error("GMAIL credentials missing!");
    }

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Error:", err);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
