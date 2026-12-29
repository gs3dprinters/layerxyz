import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { BUSINESS_WHATSAPP_NUMBER, STUDIO_INFO } from "./config";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

/** Price label for a product card. Products without a set price are quoted individually. */
export function formatProductPrice(product: { price: number; pricePrefix?: string }): string {
  return product.price > 0
    ? `${product.pricePrefix || ""}${formatPrice(product.price)}`
    : "Quote on Request";
}

export function formatDimension(mm: number): string {
  if (mm >= 1000) {
    return `${(mm / 1000).toFixed(1)}m`;
  }
  return `${mm}mm`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Basic WhatsApp link generator
 */
export function getWhatsAppUrl(message?: string): string {
  const phone = BUSINESS_WHATSAPP_NUMBER;
  const text =
    message ||
    "Hi LAYER XYZ, I'm interested in your custom 3D printed products and manufacturing services.";
  if (!phone) return "/contact";
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/**
 * Pre-filled WhatsApp link for B2B Industrial Manufacturing enquiries
 */
export function getManufacturingWhatsAppUrl(data: {
  referenceId?: string;
  fullName?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  serviceRequired?: string;
  materialPreference?: string;
  estimatedQuantity?: string;
  designAvailability?: string;
  description?: string;
  fileName?: string;
}): string {
  const phone = BUSINESS_WHATSAPP_NUMBER;
  let text = `Hi LAYER XYZ Manufacturing Team, I'd like to discuss a 3D printing / manufacturing quote${
    data.referenceId ? ` (Ref: ${data.referenceId})` : ""
  }:\n\n`;
  if (data.fullName) text += `• Name: ${data.fullName}\n`;
  if (data.companyName) text += `• Company: ${data.companyName}\n`;
  if (data.phone) text += `• Contact Number: ${data.phone}\n`;
  if (data.email) text += `• Email: ${data.email}\n`;
  if (data.serviceRequired) text += `• Service: ${data.serviceRequired}\n`;
  if (data.materialPreference) text += `• Material: ${data.materialPreference}\n`;
  if (data.estimatedQuantity) text += `• Est. Quantity: ${data.estimatedQuantity}\n`;
  if (data.designAvailability) text += `• Design Status: ${data.designAvailability}\n`;
  if (data.fileName) text += `• File Reference: ${data.fileName}\n`;
  if (data.description) text += `• Brief: ${data.description}\n`;
  text += "\nPlease let me know pricing and next steps.";
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/**
 * Pre-filled WhatsApp link for Custom Statue enquiries
 */
export function getCustomStatueWhatsAppUrl(data: {
  referenceId?: string;
  name?: string;
  phone?: string;
  email?: string;
  statueType?: string;
  height?: string;
  finish?: string;
  location?: string;
  budget?: string;
  photoLinks?: string[];
  notes?: string;
}): string {
  const phone = BUSINESS_WHATSAPP_NUMBER;
  let text = `Hi LAYER XYZ, I would like to enquire about a Custom Statue${
    data.referenceId ? ` (Ref: ${data.referenceId})` : ""
  }:\n\n`;
  if (data.name) text += `• Name: ${data.name}\n`;
  if (data.phone) text += `• Contact Number: ${data.phone}\n`;
  if (data.email) text += `• Email: ${data.email}\n`;
  if (data.statueType) text += `• Statue Style: ${data.statueType}\n`;
  if (data.height) text += `• Desired Size: ${data.height}\n`;
  if (data.finish) text += `• Finish Preference: ${data.finish}\n`;
  if (data.location) text += `• Delivery Location: ${data.location}\n`;
  if (data.budget) text += `• Approximate Budget: ${data.budget}\n`;
  if (data.notes) text += `• Customisation Details: ${data.notes}\n`;
  if (data.photoLinks?.length) {
    text += `\nReference photos:\n${data.photoLinks.join("\n")}\n`;
  } else {
    text += "\nI have reference photographs ready to attach here.";
  }
  text += "\nPlease confirm pricing, shipping charges, and estimated timeline.";
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/**
 * Pre-filled WhatsApp link for 3D Printing Service quotations
 */
export function getPrintingQuoteWhatsAppUrl(data: {
  name?: string;
  phone?: string;
  email?: string;
  fileType?: string;
  material?: string;
  quantity?: string | number;
  dimensions?: string;
  deadline?: string;
  notes?: string;
}): string {
  const phone = BUSINESS_WHATSAPP_NUMBER;
  let text = "Hi LAYER XYZ, I would like a quote for 3D Printing Services:\n\n";
  if (data.name) text += `• Name: ${data.name}\n`;
  if (data.phone) text += `• Contact Number: ${data.phone}\n`;
  if (data.email) text += `• Email: ${data.email}\n`;
  if (data.fileType) text += `• File Format: ${data.fileType}\n`;
  if (data.material) text += `• Material: ${data.material}\n`;
  if (data.quantity) text += `• Quantity: ${data.quantity}\n`;
  if (data.dimensions) text += `• Approximate Dimensions: ${data.dimensions}\n`;
  if (data.deadline) text += `• Target Deadline: ${data.deadline}\n`;
  if (data.notes) text += `• Notes / Requirements: ${data.notes}\n`;
  text +=
    "\nI have 3D files (STL/STEP/3MF) ready to share for review. Please provide a quotation.";
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/**
 * Pre-filled WhatsApp link for the step-by-step custom project form
 */
export function getCustomProjectWhatsAppUrl(data: {
  projectType?: string;
  reference?: string;
  size?: string;
  material?: string;
  colorPreference?: string;
  quantity?: string;
  deadline?: string;
  description?: string;
  name?: string;
  phone?: string;
  email?: string;
}): string {
  const lines: [string, string | undefined][] = [
    ["Project", data.projectType],
    ["I can share", data.reference],
    ["Size", data.size],
    ["Material", data.material],
    ["Colour / Finish", data.colorPreference],
    ["Quantity", data.quantity],
    ["Timeline", data.deadline],
    ["Details", data.description],
    ["Name", data.name],
    ["Contact Number", data.phone],
    ["Email", data.email],
  ];
  const details = lines
    .filter(([, value]) => value?.trim())
    .map(([label, value]) => `• ${label}: ${value}`)
    .join("\n");
  return getWhatsAppUrl(
    `Hi LAYER XYZ, I would like a quote for a custom project:\n\n${details}\n\nPlease let me know the price and next steps.`
  );
}

/**
 * Pre-filled WhatsApp link for an order priced on /instant-quote
 */
export function getInstantQuoteWhatsAppUrl(data: {
  total: string;
  items: { fileName: string; details: string; price: string }[];
}): string {
  let text = `Hi LAYER XYZ, I would like to order this 3D print, priced on your website:\n\n`;
  data.items.forEach((item, index) => {
    text += `${index + 1}. ${item.fileName}\n   ${item.details}\n   ${item.price}\n`;
  });
  text += `\nEstimated total: ${data.total}\n\nI will attach the model file here. Please confirm the final price and delivery charge.`;
  return getWhatsAppUrl(text);
}

/**
 * Pre-filled WhatsApp link for a specific product
 */
export function getProductWhatsAppUrl(data: {
  productName: string;
  size?: string;
  finish?: string;
  price?: number;
  slug?: string;
}): string {
  const phone = BUSINESS_WHATSAPP_NUMBER;
  let text = `Hi LAYER XYZ, I'm interested in "${data.productName}"`;
  if (data.size) text += ` (${data.size})`;
  if (data.finish) text += ` in ${data.finish}`;
  if (data.price) text += ` priced at ${formatPrice(data.price)}`;
  text += `\nLink: ${STUDIO_INFO.siteUrl}/product/${data.slug || ""}\n\nCould you share details on availability, customisation options, and delivery?`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/**
 * Cart WhatsApp order generator
 */
export function getWhatsAppOrderUrl(items: any[], subtotal?: number): string {
  const phone = BUSINESS_WHATSAPP_NUMBER;
  let message = "Hi LAYER XYZ! I'd like to place an order from your store:\n\n";
  items.forEach((item) => {
    const name = item.name || item.product?.name || "Object";
    const size = item.size || "";
    const finish = item.finish || "";
    const material = item.material || "";
    const price = item.price || item.product?.price || 0;
    const qty = item.quantity || 1;
    const variantParts = [size, finish, material].filter(Boolean).join(", ");
    message += `• ${name} ${variantParts ? `(${variantParts})` : ""} × ${qty} — ${formatPrice(
      price * qty
    )}\n`;
  });
  const total =
    subtotal !== undefined
      ? subtotal
      : items.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0);
  message += `\nTotal: ${formatPrice(
    total
  )}\n\nPlease confirm availability, shipping charges to my address, and payment details.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/** Keeps what a phone number can hold: digits, spaces and a plus sign at the start. */
export function cleanPhoneInput(value: string): string {
  const digitsAndSpaces = value.replace(/[^\d ]/g, "").trimStart();
  return (value.trimStart().startsWith("+") ? "+" : "") + digitsAndSpaces.slice(0, 20);
}

const EMAIL_REGEX =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

const EMAIL_DOMAIN_TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmaill.com": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "yahoo.co": "yahoo.com",
  "outlok.com": "outlook.com",
  "outllok.com": "outlook.com",
  "outlook.con": "outlook.com",
  "hotmial.com": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "iclould.com": "icloud.com",
  "icoud.com": "icloud.com",
  "rediffmial.com": "rediffmail.com",
};

/** Validates email format strictly (rejects missing TLD, bad dots, numeric/1-char TLDs, oversize addresses). */
export function isValidEmail(raw: string): boolean {
  const email = raw.trim();
  if (!email || email.length > 254) return false;
  if (!EMAIL_REGEX.test(email)) return false;

  const atIndex = email.lastIndexOf("@");
  const local = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1).toLowerCase();

  if (local.length > 64 || local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
    return false;
  }

  const labels = domain.split(".");
  if (labels.length < 2) return false;
  const tld = labels[labels.length - 1];
  if (!/^[a-z]{2,24}$/.test(tld)) return false;

  return true;
}

/** Returns a user-facing error message for an invalid email or common domain typo, or null when valid. */
export function getEmailValidationError(raw: string, required = false): string | null {
  const email = raw.trim();
  if (!email) {
    return required ? "Please enter your email address." : null;
  }
  if (!isValidEmail(email)) {
    return "Please enter a valid email address (for example, name@example.com).";
  }
  const atIndex = email.lastIndexOf("@");
  const domain = email.slice(atIndex + 1).toLowerCase();
  const suggestedDomain = EMAIL_DOMAIN_TYPOS[domain];
  if (suggestedDomain) {
    const local = email.slice(0, atIndex);
    return `Please check your email domain — did you mean ${local}@${suggestedDomain}?`;
  }
  return null;
}
