import axios from "axios";

export class MessagingProvider {
  async sendMessage(to, message) {
    throw new Error("sendMessage must be implemented");
  }
}

export class DummyProvider extends MessagingProvider {
  async sendMessage(to, message) {
    console.log(`[DUMMY] Sending to ${to}: ${message}`);
    return { success: true, provider: "DUMMY" };
  }
}

export class TwilioProvider extends MessagingProvider {
  constructor(sid, token, from) {
    super();
    this.sid = sid;
    this.token = token;
    this.from = from;
  }
  async sendMessage(to, message) {
    console.log(`[TWILIO] Sending to ${to}: ${message}`);
    if (!this.sid || !this.token || !this.from) {
        return { success: false, error: "Twilio credentials missing" };
    }
    try {
        // Standard Twilio WhatsApp API call
        // const auth = Buffer.from(`${this.sid}:${this.token}`).toString('base64');
        // await axios.post(`https://api.twilio.com/2010-04-01/Accounts/${this.sid}/Messages.json`,
        //   new URLSearchParams({
        //     From: `whatsapp:${this.from}`,
        //     To: `whatsapp:${to}`,
        //     Body: message
        //   }),
        //   { headers: { Authorization: `Basic ${auth}` } }
        // );
        return { success: true, provider: "TWILIO" };
    } catch (error) {
        return { success: false, error: error.message };
    }
  }
}

export class WhatsAppProvider extends MessagingProvider {
  async sendMessage(to, message) {
    console.log(`[WHATSAPP] Sending to ${to}: ${message}`);
    // Meta WhatsApp Business API implementation would go here
    return { success: true, provider: "WHATSAPP" };
  }
}

export class TelegramProvider extends MessagingProvider {
  constructor(token) {
    super();
    this.token = token;
  }
  async sendMessage(to, message) {
    console.log(`[TELEGRAM] Sending to ${to}: ${message}`);
    if (!this.token) return { success: false, error: "No Telegram token" };
    try {
      await axios.post(`https://api.telegram.org/bot${this.token}/sendMessage`, {
        chat_id: to,
        text: message,
        parse_mode: 'Markdown'
      });
      return { success: true, provider: "TELEGRAM" };
    } catch (error) {
      console.error("Telegram error:", error.response?.data || error.message);
      return { success: false, error: error.message };
    }
  }
}

export function getProvider(settings) {
  switch (settings.whatsappProvider) {
    case "TWILIO":
      return new TwilioProvider(settings.twilioSid, settings.twilioToken, settings.twilioFrom);
    case "WHATSAPP":
      return new WhatsAppProvider();
    case "TELEGRAM":
      return new TelegramProvider(settings.telegramBotToken);
    default:
      return new DummyProvider();
  }
}
