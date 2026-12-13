
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Building2, Lock, Mail, MapPin, Phone, Truck, User } from "lucide-react";

import { useCustomerAuth, useTr } from "../../shared/CustomerAuthContext";
import { registerCustomer } from "../../shared/customerAuth";
import { AuthLayout, FormAlert, SubmitButton, TextField } from "../../components/Account/AccountUi";
const FIELDS = ["name", "email", "phone", "company", "address", "fleet_size", "password", "password_confirmation"];
const EMPTY = Object.fromEntries(FIELDS.map((field) => [field, ""]));

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const BD_PHONE_RE = /^(?:\+?88)?01[3-9]\d{8}$/;

/** Field rules → returns an error key, or "" when valid. */
function check(field, value, all) {
  const v = String(value || "").trim();
  if (!v) return "required";
  switch (field) {
    case "name":
    case "company":
    case "address":
      return v.length >= 2 ? "" : "short";
    case "email":
      return EMAIL_RE.test(v) ? "" : "email";
    case "phone":
      return BD_PHONE_RE.test(v.replace(/[\s-]/g, "")) ? "" : "phone";
    case "fleet_size":
      return Number.isInteger(Number(v)) && Number(v) >= 1 ? "" : "fleet";
    case "password":
      return v.length >= 8 ? "" : "password";
    case "password_confirmation":
      return v === String(all.password || "").trim() ? "" : "match";
    default:
      return "";
  }
}

export default function SignUp() {
  const tr = useTr();
  const navigate = useNavigate();
  const location = useLocation();
  const { customer } = useCustomerAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  // Mirrors typed values only for live ✓ states — inputs stay uncontrolled (Avro-safe).
  const [values, setValues] = useState(EMPTY);
  const [shake, setShake] = useState(0);

  useEffect(() => {
    if (customer) navigate("/dashboard", { replace: true });
  }, [customer, navigate]);

  const messages = {
    required: tr("This field is required.", "এই ঘরটি পূরণ করুন।"),
    short: tr("Please enter at least 2 characters.", "কমপক্ষে ২ অক্ষর লিখুন।"),
    email: tr("Enter a valid email address.", "সঠিক ইমেইল ঠিকানা লিখুন।"),
    phone: tr("Enter a valid mobile number (01XXXXXXXXX).", "সঠিক মোবাইল নম্বর লিখুন (01XXXXXXXXX)।"),
    fleet: tr("Enter at least 1 vehicle.", "কমপক্ষে ১টি গাড়ি লিখুন।"),
    password: tr("Password must be at least 8 characters.", "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।"),
    match: tr("Passwords do not match.", "পাসওয়ার্ড মিলছে না।"),
  };

  const valid = (field) => !check(field, values[field], values);
  const ready = FIELDS.every(valid);

  const handleInput = (event) => {
    const { name, value } = event.target;
    if (!(name in EMPTY)) return;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors(({ [name]: _removed, ...rest }) => rest);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const details = Object.fromEntries(FIELDS.map((field) => [field, String(form.get(field) || "").trim()]));
    setValues(details);

    const clientErrors = Object.fromEntries(
      FIELDS.map((field) => [field, check(field, details[field], details)])
        .filter(([, key]) => key)
        .map(([field, key]) => [field, messages[key]]),
    );
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setError("");
      setShake((n) => n + 1);
      return;
    }

    setSubmitting(true);
    setError("");
    setFieldErrors({});
    try {
      await registerCustomer({
        ...details,
        phone: details.phone.replace(/[\s-]/g, ""),
        fleet_size: Number(details.fleet_size),
      });
      navigate("/dashboard", { replace: true });
    } catch (signupError) {
      setFieldErrors(signupError.fieldErrors || {});
      setError(
        signupError.status === 422
          ? tr("Please check the highlighted fields.", "চিহ্নিত ঘরগুলো ঠিক করুন।")
          : signupError.message,
      );
      setShake((n) => n + 1);
      setSubmitting(false);
    }
  };

  // Server errors may arrive as arrays (Laravel) — show the first message.
  const errorFor = (field) => {
    const e = fieldErrors[field];
    return Array.isArray(e) ? e[0] : e;
  };

  const field = (id) => ({ id, valid: valid(id), error: errorFor(id) });

  return (
    <div className="mt-16">
      <Helmet>
        <title>{tr("Create account | Tramessy", "অ্যাকাউন্ট খুলুন | Tramessy")}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <AuthLayout
        title={tr("Create your account", "আপনার অ্যাকাউন্ট খুলুন")}
        subtitle={tr(
          "It takes a minute. You'll manage your Tramessy subscription from here.",
          "এক মিনিট লাগবে। এখান থেকেই আপনার ট্রামেসি সাবস্ক্রিপশন পরিচালনা করবেন।",
        )}
        footer={
          <>
            {tr("Already have an account?", "আগে থেকেই অ্যাকাউন্ট আছে?")}{" "}
            <Link to="/signin" state={location.state} className="font-semibold text-[#14b8a6] hover:underline">
              {tr("Sign in", "সাইন ইন")}
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit} onInput={handleInput} noValidate className="space-y-4">
          <FormAlert>{error}</FormAlert>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField {...field("name")} label={tr("Full name", "পুরো নাম")} icon={User} autoComplete="name" placeholder={tr("Your name", "আপনার নাম")} autoFocus />
            <TextField {...field("phone")} label={tr("Mobile number", "মোবাইল নম্বর")} icon={Phone} type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" />
          </div>
          <TextField {...field("email")} label={tr("Email", "ইমেইল")} icon={Mail} type="email" autoComplete="email" placeholder="you@company.com" />
          <div className="grid gap-4 sm:grid-cols-[1fr_9.5rem]">
            <TextField {...field("company")} label={tr("Company name", "কোম্পানির নাম")} icon={Building2} autoComplete="organization" placeholder={tr("Your company", "আপনার কোম্পানি")} />
            <TextField {...field("fleet_size")} label={tr("Vehicles", "গাড়ির সংখ্যা")} icon={Truck} type="number" min="1" inputMode="numeric" placeholder="10" />
          </div>
          <TextField {...field("address")} label={tr("Address", "ঠিকানা")} icon={MapPin} autoComplete="street-address" placeholder={tr("Area, city", "এলাকা, শহর")} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField {...field("password")} label={tr("Password", "পাসওয়ার্ড")} icon={Lock} type="password" autoComplete="new-password" placeholder="••••••••" hint={tr("At least 8 characters", "কমপক্ষে ৮ অক্ষর")} />
            <TextField {...field("password_confirmation")} label={tr("Confirm password", "পাসওয়ার্ড আবার লিখুন")} icon={Lock} type="password" autoComplete="new-password" placeholder="••••••••" />
          </div>

          <SubmitButton
            loading={submitting}
            loadingText={tr("Creating account…", "অ্যাকাউন্ট খোলা হচ্ছে…")}
            ready={ready}
            shake={shake}
          >
            {tr("Create account", "অ্যাকাউন্ট খুলুন")}
          </SubmitButton>
        </form>
      </AuthLayout>
    </div>
  );
}