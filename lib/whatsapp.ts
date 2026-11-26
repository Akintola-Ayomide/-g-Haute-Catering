export function normaliseWhatsAppNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");

  if (digits.startsWith("0") && digits.length === 11) {
    return `234${digits.slice(1)}`;
  }

  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string) {
  const number = normaliseWhatsAppNumber(phone);
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function buildEnquiryWhatsAppMessage(input: {
  reference: string;
  eventType: string;
  eventDate: string;
  guestCount: number;
  customerName?: string;
}) {
  const lines = [
    `Hello Ògó, I have just submitted a catering enquiry.`,
    `Reference: ${input.reference}`,
    `Occasion: ${input.eventType}`,
    `Date: ${input.eventDate}`,
    `Guests: ${input.guestCount}`,
  ];

  if (input.customerName) lines.push(`Name: ${input.customerName}`);

  lines.push("", "I would like to discuss the menu and quotation.");
  return lines.join("\n");
}
