// import { useEffect, useState } from "react";
// import { Link, useLocation, useNavigate } from "react-router-dom";
// import { Helmet } from "react-helmet-async";
// import { Lock, Mail } from "lucide-react";
// import { AuthLayout, FormAlert, SubmitButton, TextField } from "../../components/Account/AccountUi";
// import { useCustomerAuth, useTr } from "../../shared/CustomerAuthContext";
// import { loginCustomer } from "../../shared/customerAuth";

// /** Only return to pages inside the customer dashboard after login. */
// function safeRedirect(path) {
//   return typeof path === "string" && path.startsWith("/dashboard") ? path : "/dashboard";
// }

// export default function SignIn() {
//   const tr = useTr();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { customer } = useCustomerAuth();
//   const redirectTo = safeRedirect(location.state?.from);
//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     if (customer) navigate(redirectTo, { replace: true });
//   }, [customer, navigate, redirectTo]);

//   const handleSubmit = async (event) => {
//     event.preventDefault();
//     // Read values from the form itself, so keyboard tools (e.g. Avro) never lose typed text.
//     const form = new FormData(event.currentTarget);
//     const email = String(form.get("email") || "").trim();
//     const password = String(form.get("password") || "");

//     if (!email || !password) {
//       setError(tr("Enter your email and password.", "ইমেইল ও পাসওয়ার্ড লিখুন।"));
//       return;
//     }

//     setSubmitting(true);
//     setError("");
//     try {
//       await loginCustomer(email, password);
//       navigate(redirectTo, { replace: true });
//     } catch (loginError) {
//       setError(
//         loginError.status === 422
//           ? tr("The email or password is incorrect.", "ইমেইল বা পাসওয়ার্ড সঠিক নয়।")
//           : loginError.message,
//       );
//       setSubmitting(false);
//     }
//   };

//   return (
//     <>
//       <Helmet>
//         <title>{tr("Sign in | Tramessy", "সাইন ইন | Tramessy")}</title>
//         <meta name="robots" content="noindex" />
//       </Helmet>
//       <AuthLayout
//         title={tr("Welcome back", "আবার স্বাগতম")}
//         subtitle={tr("Sign in to your Tramessy customer account.", "আপনার ট্রামেসি কাস্টমার অ্যাকাউন্টে সাইন ইন করুন।")}
//         footer={
//           <>
//             {tr("New to Tramessy?", "ট্রামেসিতে নতুন?")}{" "}
//             <Link to="/signup" state={location.state} className="font-semibold text-primary hover:underline">
//               {tr("Create an account", "অ্যাকাউন্ট খুলুন")}
//             </Link>
//           </>
//         }
//       >
//         <form onSubmit={handleSubmit} noValidate className="space-y-5">
//           <FormAlert>{error}</FormAlert>
//           <TextField
//             id="email"
//             label={tr("Email", "ইমেইল")}
//             icon={Mail}
//             type="email"
//             autoComplete="email"
//             placeholder="you@company.com"
//             autoFocus
//           />
//           <TextField
//             id="password"
//             label={tr("Password", "পাসওয়ার্ড")}
//             icon={Lock}
//             type="password"
//             autoComplete="current-password"
//           />
//           <SubmitButton loading={submitting} loadingText={tr("Signing in…", "সাইন ইন হচ্ছে…")}>
//             {tr("Sign in", "সাইন ইন")}
//           </SubmitButton>
//         </form>
//       </AuthLayout>
//     </>
//   );
// }


import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Lock, Mail } from "lucide-react";
import { AuthLayout, FormAlert, SubmitButton, TextField } from "../../components/Account/AccountUi";
import { useCustomerAuth, useTr } from "../../shared/CustomerAuthContext";
import { loginCustomer } from "../../shared/customerAuth";

/** Only return to pages inside the customer dashboard after login. */
function safeRedirect(path) {
  return typeof path === "string" && path.startsWith("/dashboard") ? path : "/dashboard";
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const isValid = {
  email: (v) => EMAIL_RE.test(v.trim()),
  password: (v) => v.length > 0,
};

export default function SignIn() {
  const tr = useTr();
  const navigate = useNavigate();
  const location = useLocation();
  const { customer } = useCustomerAuth();
  const redirectTo = safeRedirect(location.state?.from);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  // Mirrors typed values only for live ✓ states — inputs stay uncontrolled (Avro-safe).
  const [values, setValues] = useState({ email: "", password: "" });
  const [shake, setShake] = useState(0);

  useEffect(() => {
    if (customer) navigate(redirectTo, { replace: true });
  }, [customer, navigate, redirectTo]);

  const handleInput = (event) => {
    const { name, value } = event.target;
    if (!(name in values)) return;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors(({ [name]: _removed, ...rest }) => rest);
  };

  const ready = isValid.email(values.email) && isValid.password(values.password);

  const handleSubmit = async (event) => {
    event.preventDefault();
    // Read values from the form itself, so keyboard tools (e.g. Avro) never lose typed text.
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    setValues({ email, password });

    const nextErrors = {};
    if (!email) nextErrors.email = tr("Enter your email.", "ইমেইল লিখুন।");
    else if (!isValid.email(email)) nextErrors.email = tr("Enter a valid email address.", "সঠিক ইমেইল ঠিকানা লিখুন।");
    if (!password) nextErrors.password = tr("Enter your password.", "পাসওয়ার্ড লিখুন।");

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setError("");
      setShake((n) => n + 1);
      return;
    }

    setSubmitting(true);
    setError("");
    setFieldErrors({});
    try {
      await loginCustomer(email, password);
      navigate(redirectTo, { replace: true });
    } catch (loginError) {
      setError(
        loginError.status === 422
          ? tr("The email or password is incorrect.", "ইমেইল বা পাসওয়ার্ড সঠিক নয়।")
          : loginError.message,
      );
      setShake((n) => n + 1);
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-16">
      <Helmet>
        <title>{tr("Sign in | Tramessy", "সাইন ইন | Tramessy")}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <AuthLayout
        title={tr("Welcome back", "আবার স্বাগতম")}
        subtitle={tr("Sign in to your Tramessy customer account.", "আপনার ট্রামেসি কাস্টমার অ্যাকাউন্টে সাইন ইন করুন।")}
        footer={
          <>
            {tr("New to Tramessy?", "ট্রামেসিতে নতুন?")}{" "}
            <Link to="/signup" state={location.state} className="font-semibold text-[#14b8a6] hover:underline">
              {tr("Create an account", "অ্যাকাউন্ট খুলুন")}
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit} onInput={handleInput} noValidate className="space-y-5">
          <FormAlert>{error}</FormAlert>
          <TextField
            id="email"
            label={tr("Email", "ইমেইল")}
            icon={Mail}
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            valid={isValid.email(values.email)}
            error={fieldErrors.email}
            autoFocus
          />
          <TextField
            id="password"
            label={tr("Password", "পাসওয়ার্ড")}
            icon={Lock}
            type="password"
            autoComplete="current-password"
            placeholder={tr("Enter your password", "আপনার পাসওয়ার্ড লিখুন")}
            valid={isValid.password(values.password)}
            error={fieldErrors.password}
          />
          <SubmitButton
            loading={submitting}
            loadingText={tr("Signing in…", "সাইন ইন হচ্ছে…")}
            ready={ready}
            shake={shake}
          >
            {tr("Sign in", "সাইন ইন")}
          </SubmitButton>
        </form>
      </AuthLayout>
    </div>
  );
}