/**
 * Builds the Botpress Knowledge Base documents from the website's own content, so the AI agent
 * answers with exactly what the website says.
 *
 *   npm run build:ai-knowledge
 *
 * Output: ../docs/ai-agent/knowledge-base/tramessy-knowledge-en.md and tramessy-knowledge-bn.md
 * Upload both files to Botpress > Knowledge Base after any change to prices, features or FAQ.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(root, "../docs/ai-agent/knowledge-base");
// Commented-out code (old pricing blocks) is removed so only what the page renders is used.
const pricingSource = readFileSync(resolve(root, "src/Pages/PackagePricing/PackagePricing.jsx"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
  .split("\n")
  .filter((line) => !line.trim().startsWith("//"))
  .join("\n");
const content = {
  en: JSON.parse(readFileSync(resolve(root, "src/i18n/en.json"), "utf8")),
  bn: JSON.parse(readFileSync(resolve(root, "src/i18n/bn.json"), "utf8")),
};

const get = (obj, path) => path.split(".").reduce((value, key) => value?.[key], obj);
const bnDigits = (value) => String(value).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
const toNumber = (value) =>
  parseInt(String(value).replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d)).replace(/[^\d]/g, ""), 10);

/** Leaf strings of a section, skipping UI-only labels such as placeholders and buttons. */
function leafTexts(value, skip = /placeholder|button|copied|submit|^form$|^tab$|^bannar$/i, key = "") {
  if (typeof value === "string") return skip.test(key) ? [] : [value.trim()];
  if (Array.isArray(value)) return value.flatMap((item) => leafTexts(item, skip, key));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => (skip.test(k) ? [] : leafTexts(v, skip, k)));
  }
  return [];
}

function section(title, lines) {
  const unique = [...new Set(lines.filter(Boolean))];
  return unique.length ? `## ${title}\n\n${unique.map((line) => `- ${line}`).join("\n")}\n` : "";
}

/** Plans exactly as PackagePricing.jsx renders them: name, price, included and excluded features. */
function pricingPlans(lang) {
  const t = (key) => get(content[lang], key) ?? "";
  const blocks = pricingSource.split(/\btitle:\s*t\("pricing\.plans\./).slice(1);

  return blocks.map((block) => {
    const id = block.match(/^(\w+)\./)[1];
    const features = [...block.matchAll(/\{\s*text:\s*t\("([^"]+)"\),\s*included:\s*(true|false)\s*\}/g)].map(
      ([, key, included]) => ({ text: t(key), included: included === "true" }),
    );
    return {
      name: t(`pricing.plans.${id}.name`),
      description: t(`pricing.plans.${id}.description`),
      price: toNumber(t(`pricing.plans.${id}.price`)),
      period: t(`pricing.plans.${id}.period`) || t("pricing.plans.basic.period"),
      popular: /isPopular:\s*true/.test(block.split(/features:/)[0]),
      features,
    };
  });
}

const words = {
  en: {
    title: "Tramessy – Official Knowledge Base (English)",
    intro:
      "Tramessy is a subscription-based Transport Management Software (TMS) by BMS Tech Logistics Ltd., Dhaka, Bangladesh. This document is generated from the official website. Answer only from this information.",
    pricing: "Packages and pricing",
    monthly: "Monthly payment",
    halfYearly: "6-month payment (10% discount)",
    yearly: "Yearly payment (20% discount)",
    perMonth: "BDT per month",
    includes: "Includes",
    excludes: "Not included",
    popular: "Most popular",
    pricingNote:
      "Discounted prices are what the website shows per month when paying 6 months or 1 year in advance. For custom needs, more vehicles or anything not listed, the customer should contact the sales team.",
    faq: "Frequently asked questions",
    sections: {
      hero: "Overview",
      about: "About Tramessy and BMS Tech Logistics",
      services: "Company services",
      features: "Software features",
      why_choose: "Why choose Tramessy",
      benefits: "Benefits",
      business_types: "Business types served",
      technology: "Technology",
      product: "Product",
      "app-download": "Mobile app",
    },
    payment: "How to pay (website payment page)",
    manual: `## Customer account on the website

- Visitors can create a free account on the website with "Sign up" (top menu). Required: full name, mobile number, email, company name, number of vehicles, address and a password of at least 8 characters.
- "Sign in" uses email and password.
- After signing in, the customer dashboard shows account details and links to packages, a free demo and support.
- In "Profile & password" the customer can update name, mobile, company, vehicle count and address, and change the password. Changing the password signs out other devices.
- The sign-in email cannot be changed by the customer; they should contact support.
- The website account is for the Tramessy website. Access to the Tramessy software itself is set up by the Tramessy team after purchase or demo.

## Free demo

- A free demo can be booked from the "Demo Book" button or the Contact page (name, email, phone, company, message). The team replies within 24 hours on business days.

## Contact and human support

- Hotline: 09666-700722
- Phone / WhatsApp: +880 1627-355382
- Email: info@tramessy.com
- Office: House-18 (Ground Floor), Road-3, Nikunja-2, Khilkhet, Dhaka, Bangladesh
- Office hours: Saturday – Thursday, 9:00 AM – 6:30 PM. Online support 24/7.

## What Tramessy does not offer

- Tramessy is software for transport businesses. It does not ship parcels, does not buy products from Amazon, Walmart, eBay or AliExpress, and does not run international shipping (Buy For Me / Ship For Me) services. For such questions, say politely that Tramessy does not provide that service.
`,
  },
  bn: {
    title: "ট্রামেসি – অফিসিয়াল নলেজ বেস (বাংলা)",
    intro:
      "ট্রামেসি হলো BMS Tech Logistics Ltd. (ঢাকা, বাংলাদেশ)-এর সাবস্ক্রিপশন-ভিত্তিক ট্রান্সপোর্ট ম্যানেজমেন্ট সফটওয়্যার (TMS)। এই ডকুমেন্ট অফিসিয়াল ওয়েবসাইট থেকে তৈরি। শুধু এই তথ্য থেকে উত্তর দিন।",
    pricing: "প্যাকেজ ও মূল্য",
    monthly: "মাসিক পেমেন্ট",
    halfYearly: "৬ মাসের পেমেন্ট (১০% ছাড়)",
    yearly: "বাৎসরিক পেমেন্ট (২০% ছাড়)",
    perMonth: "টাকা প্রতি মাস",
    includes: "যা আছে",
    excludes: "যা নেই",
    popular: "সবচেয়ে জনপ্রিয়",
    pricingNote:
      "ছাড়ের দাম হলো ৬ মাস বা ১ বছরের টাকা একসাথে দিলে ওয়েবসাইটে দেখানো মাসিক দাম। কাস্টম প্রয়োজন, বেশি গাড়ি বা তালিকায় নেই এমন কিছুর জন্য সেলস টিমের সাথে যোগাযোগ করতে বলুন।",
    faq: "সাধারণ প্রশ্নোত্তর",
    sections: {
      hero: "পরিচিতি",
      about: "ট্রামেসি ও BMS Tech Logistics সম্পর্কে",
      services: "কোম্পানির সেবা",
      features: "সফটওয়্যারের ফিচার",
      why_choose: "কেন ট্রামেসি",
      benefits: "সুবিধা",
      business_types: "যেসব ব্যবসার জন্য",
      technology: "প্রযুক্তি",
      product: "প্রোডাক্ট",
      "app-download": "মোবাইল অ্যাপ",
    },
    payment: "কীভাবে পেমেন্ট করবেন (ওয়েবসাইটের পেমেন্ট পেজ)",
    manual: `## ওয়েবসাইটে কাস্টমার অ্যাকাউন্ট

- ওয়েবসাইটের উপরের মেনুর "সাইন ইন" থেকে "সাইন আপ" করে ফ্রি অ্যাকাউন্ট খোলা যায়। লাগবে: পুরো নাম, মোবাইল নম্বর, ইমেইল, কোম্পানির নাম, গাড়ির সংখ্যা, ঠিকানা এবং কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড।
- সাইন ইন হয় ইমেইল ও পাসওয়ার্ড দিয়ে।
- সাইন ইনের পর ড্যাশবোর্ডে অ্যাকাউন্টের তথ্য এবং প্যাকেজ, ফ্রি ডেমো ও সাপোর্টের লিংক থাকে।
- "প্রোফাইল ও পাসওয়ার্ড" থেকে নাম, মোবাইল, কোম্পানি, গাড়ির সংখ্যা, ঠিকানা আপডেট এবং পাসওয়ার্ড পরিবর্তন করা যায়। পাসওয়ার্ড বদলালে অন্য সব ডিভাইস থেকে লগ আউট হয়ে যায়।
- সাইন ইনের ইমেইল কাস্টমার নিজে বদলাতে পারেন না; সাপোর্টে যোগাযোগ করতে হবে।
- ওয়েবসাইটের অ্যাকাউন্ট শুধু ওয়েবসাইটের জন্য। ট্রামেসি সফটওয়্যারের অ্যাক্সেস কেনার বা ডেমোর পর ট্রামেসি টিম সেট আপ করে দেয়।

## ফ্রি ডেমো

- "ডেমো বুক" বাটন বা Contact পেজ থেকে ফ্রি ডেমো বুক করা যায় (নাম, ইমেইল, ফোন, কোম্পানি, মেসেজ)। কর্মদিবসে ২৪ ঘণ্টার মধ্যে উত্তর দেওয়া হয়।

## যোগাযোগ ও মানুষের সাপোর্ট

- হটলাইন: 09666-700722
- ফোন / হোয়াটসঅ্যাপ: +880 1627-355382
- ইমেইল: info@tramessy.com
- অফিস: বাড়ি-১৮ (নিচতলা), রোড-৩, নিকুঞ্জ-২, খিলক্ষেত, ঢাকা, বাংলাদেশ
- অফিস সময়: শনিবার – বৃহস্পতিবার, সকাল ৯:০০ – সন্ধ্যা ৬:৩০। অনলাইন সাপোর্ট ২৪/৭।

## ট্রামেসি যা দেয় না

- ট্রামেসি পরিবহন ব্যবসার সফটওয়্যার। এটি পার্সেল পাঠায় না, Amazon/Walmart/eBay/AliExpress থেকে পণ্য কিনে দেয় না, এবং আন্তর্জাতিক শিপিং (Buy For Me / Ship For Me) সেবা দেয় না। এমন প্রশ্নে ভদ্রভাবে বলুন যে ট্রামেসি এই সেবা দেয় না।
`,
  },
};

function build(lang) {
  const c = content[lang];
  const w = words[lang];
  const num = (n) => (lang === "bn" ? bnDigits(n) : String(n));
  const parts = [`# ${w.title}\n\n${w.intro}\n`];

  for (const [key, title] of Object.entries(w.sections)) {
    parts.push(section(title, leafTexts(c[key])));
  }

  const plans = pricingPlans(lang)
    .map((plan) => {
      const lines = [
        `### ${plan.name}${plan.popular ? ` (${w.popular})` : ""}`,
        "",
        plan.description,
        "",
        `- ${w.monthly}: ${num(plan.price)} ${w.perMonth}`,
        `- ${w.halfYearly}: ${num(Math.round(plan.price * 0.9))} ${w.perMonth}`,
        `- ${w.yearly}: ${num(Math.round(plan.price * 0.8))} ${w.perMonth}`,
        "",
        `${w.includes}:`,
        ...plan.features.filter((f) => f.included).map((f) => `- ${f.text}`),
      ];
      const excluded = plan.features.filter((f) => !f.included);
      if (excluded.length) lines.push("", `${w.excludes}:`, ...excluded.map((f) => `- ${f.text}`));
      return lines.join("\n");
    })
    .join("\n\n");
  parts.push(`## ${w.pricing}\n\n${plans}\n\n${w.pricingNote}\n`);

  const faq = (c.faq?.questions ?? []).map((q) => `**${q.question}**\n\n${q.answer}`).join("\n\n");
  parts.push(`## ${w.faq}\n\n${faq}\n`);

  const p = c.payment ?? {};
  parts.push(
    `## ${w.payment}\n\n${p.description ?? ""}\n\n${[p.step1, p.step2, p.step3, p.step4]
      .filter(Boolean)
      .map((s, i) => `${i + 1}. ${s}`)
      .join("\n")}\n`,
  );

  parts.push(w.manual);
  return parts.filter(Boolean).join("\n");
}

mkdirSync(outDir, { recursive: true });
for (const lang of ["en", "bn"]) {
  const file = resolve(outDir, `tramessy-knowledge-${lang}.md`);
  writeFileSync(file, build(lang));
  console.log(`Wrote ${file}`);
}
