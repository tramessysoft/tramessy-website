// // import { useState } from "react";
// import { Link } from "react-router-dom";
// import { CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
// import logo from "../../assets/logo.svg";
// import { useTr } from "../../shared/CustomerAuthContext";

// export function TextField({
//   id,
//   label,
//   icon: Icon,
//   type = "text",
//   error,
//   hint,
//   trailing,
//   className = "",
//   ...inputProps
// }) {
//   const [show, setShow] = useState(false);
//   const isPassword = type === "password";

//   return (
//     <div className={`flex flex-col gap-1.5 text-left ${className}`}>
//       <div className="flex items-center justify-between">
//         <label htmlFor={id} className="text-sm font-medium text-slate-700">
//           {label}
//         </label>
//         {trailing}
//       </div>
//       <div className="relative">
//         {Icon && (
//           <Icon
//             className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
//             aria-hidden="true"
//           />
//         )}
//         <input
//           id={id}
//           name={id}
//           type={isPassword && show ? "text" : type}
//           aria-invalid={Boolean(error)}
//           aria-describedby={error ? `${id}-error` : undefined}
//           className={`h-11 w-full rounded-lg border bg-white text-[15px] text-slate-900 outline-none transition disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 placeholder:text-slate-400 focus:ring-2 ${
//             Icon ? "pl-10" : "pl-3.5"
//           } ${isPassword ? "pr-10" : "pr-3.5"} ${
//             error
//               ? "border-red-400 focus:border-red-500 focus:ring-red-100"
//               : "border-slate-300 focus:border-secondary focus:ring-teal-100"
//           }`}
//           {...inputProps}
//         />
//         {isPassword && (
//           <button
//             type="button"
//             onClick={() => setShow((shown) => !shown)}
//             className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition-colors hover:text-slate-700"
//             aria-label={show ? "Hide password" : "Show password"}
//           >
//             {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
//           </button>
//         )}
//       </div>
//       {error ? (
//         <p id={`${id}-error`} className="text-xs text-red-600">
//           {error}
//         </p>
//       ) : (
//         hint && <p className="text-xs text-slate-500">{hint}</p>
//       )}
//     </div>
//   );
// }

// export function SubmitButton({ loading, children, loadingText }) {
//   return (
//     <button
//       type="submit"
//       disabled={loading}
//       className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70"
//     >
//       {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
//       {loading ? loadingText : children}
//     </button>
//   );
// }

// export function FormAlert({ children, tone = "error" }) {
//   if (!children) return null;
//   const styles = tone === "success" ? "bg-teal-50 text-teal-800" : "bg-red-50 text-red-700";
//   return (
//     <p role={tone === "error" ? "alert" : "status"} className={`rounded-lg px-3.5 py-2.5 text-sm ${styles}`}>
//       {children}
//     </p>
//   );
// }

// /** Two-column page for Sign in / Sign up: brand panel on the left, form on the right. */
// export function AuthLayout({ title, subtitle, children, footer }) {
//   const tr = useTr();
//   const benefits = [
//     tr("Track your package, payments and renewal dates", "প্যাকেজ, পেমেন্ট ও রিনিউয়ের তারিখ এক জায়গায়"),
//     tr("Book demos and follow every request you send", "ডেমো বুকিং ও আপনার সব অনুরোধের অবস্থা দেখুন"),
//     tr("Open support tickets and see our replies", "সাপোর্ট টিকিট খুলুন, আমাদের উত্তর দেখুন"),
//   ];

//   return (
//     <div className="min-h-screen bg-slate-50 pt-20 text-left">
//       <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl lg:grid-cols-2">
//         <aside className="blog-hero relative hidden overflow-hidden bg-primary px-12 py-16 text-white lg:flex lg:flex-col lg:justify-between">
//           <div className="relative">
//             <p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal-300">
//               {tr("Customer account", "কাস্টমার অ্যাকাউন্ট")}
//             </p>
//             <h2 className="mt-4 text-3xl font-bold leading-tight">
//               {tr("Everything about your Tramessy subscription, in one place.", "আপনার ট্রামেসি সাবস্ক্রিপশনের সবকিছু, এক জায়গায়।")}
//             </h2>
//             <ul className="mt-10 space-y-4">
//               {benefits.map((benefit) => (
//                 <li key={benefit} className="flex items-start gap-3 text-white/85">
//                   <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-300" aria-hidden="true" />
//                   {benefit}
//                 </li>
//               ))}
//             </ul>
//           </div>
//           <p className="relative text-sm text-white/60">
//             {tr("Need help? Call or WhatsApp our support team any day.", "সাহায্য দরকার? যেকোনো দিন আমাদের সাপোর্ট টিমকে কল বা হোয়াটসঅ্যাপ করুন।")}
//           </p>
//         </aside>

//         <main className="flex items-center justify-center px-4 py-12 sm:px-8">
//           <div className="w-full max-w-md">
//             <Link to="/" className="mb-8 inline-block lg:hidden">
//               <img src={logo} alt="Tramessy" className="h-7" />
//             </Link>
//             <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
//             {subtitle && <p className="mt-2 text-slate-600">{subtitle}</p>}
//             <div className="mt-8">{children}</div>
//             {footer && <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>}
//           </div>
//         </main>
//       </div>
//     </div>
//   );
// }


import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Check, Eye, EyeOff, Sparkles, Truck, X } from "lucide-react";
import { useTr } from "../../shared/CustomerAuthContext";
import authTransport from "../../assets/auth-transport.svg";

/*
 * Tramessy auth UI kit — sign in / sign up.
 * Brand: navy #11375b · teal #14b8a6
 */

/* Light, video-style flourishes + small keyframes used by the kit. */
function AuthStyles() {
  return (
    <style>{`
      @keyframes tm-wave { 0%,60%,100%{transform:rotate(0)} 10%,30%{transform:rotate(16deg)} 20%,40%{transform:rotate(-8deg)} }
      @keyframes tm-pop { 0%{transform:scale(.6);opacity:0} 70%{transform:scale(1.12)} 100%{transform:scale(1);opacity:1} }
      @keyframes tm-shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-6px)} 40%,80%{transform:translateX(6px)} }
      @keyframes tm-rise { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:none} }
      .tm-wave{display:inline-block;transform-origin:70% 70%;animation:tm-wave 2.2s ease-in-out infinite}
      .tm-pop{animation:tm-pop .35s ease-out both}
      .tm-shake{animation:tm-shake .4s ease-in-out}
      .tm-rise{animation:tm-rise .6s cubic-bezier(.2,.7,.2,1) both}
    `}</style>
  );
}

function BackgroundCurves() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <g stroke="#14b8a6" strokeWidth="1.6" opacity="0.35">
        <path d="M-40 160 C120 40 260 260 200 120 C160 20 60 60 90 150 C130 260 330 120 420 30" />
        <path d="M1480 120 C1320 220 1200 40 1260 160 C1300 240 1400 200 1380 130" />
        <path d="M980 940 C1040 780 1180 760 1220 840 C1260 920 1120 960 1110 870 C1100 790 1300 720 1480 760" />
        <path d="M-60 760 C120 700 220 820 160 900" />
      </g>
    </svg>
  );
}

export function AuthLayout({ title, subtitle, footer, children }) {
  const tr = useTr();

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#e7f8f5] via-[#f3fbfa] to-[#e6edf5] px-4 py-8 sm:py-12">
      <AuthStyles />
      <BackgroundCurves />

      <div className="tm-rise relative grid w-full max-w-6xl overflow-hidden rounded-[28px] bg-white p-2.5 shadow-[0_30px_80px_-30px_rgba(17,55,91,0.35)] ring-1 ring-[#11375b]/5 lg:grid-cols-[1.05fr_1fr]">
        {/* ——— Form column ——— */}
        <div className="flex flex-col justify-center px-5 py-10 sm:px-12 lg:px-16">
          <div className="mx-auto w-full max-w-md">
            <Link to="/" className="mx-auto mb-6 flex w-fit items-center gap-2" aria-label="Tramessy home">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#11375b] text-white shadow-lg shadow-[#11375b]/20">
                <Truck className="h-5 w-5" strokeWidth={2.2} />
              </span>
            </Link>

            <h1 className="text-center font-serif text-4xl font-semibold tracking-tight text-[#11375b] sm:text-[2.6rem]">
              {title}
            </h1>
            {subtitle && <p className="mx-auto mt-2 max-w-sm text-center text-sm leading-6 text-slate-500">{subtitle}</p>}

            <div className="mt-8">{children}</div>

            {footer && <p className="mt-8 text-center text-sm text-slate-500">{footer}</p>}
          </div>
        </div>

        {/* ——— Image column ——— */}
        <div className="relative hidden min-h-[640px] overflow-hidden rounded-[22px] lg:block">
          <img
            src={authTransport}
            alt={tr("Tramessy truck on the highway", "হাইওয়েতে ট্রামেসি ট্রাক")}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#11375b]/25 via-transparent to-transparent" />

          {/* top label */}
          <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-[#11375b] backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-[#14b8a6]" />
            {tr("Smart Transport & Distribution ERP", "স্মার্ট ট্রান্সপোর্ট ও ডিস্ট্রিবিউশন ERP")}
          </div>

          {/* floating story card */}
          <div className="tm-rise absolute bottom-5 right-5 w-[min(320px,calc(100%-2.5rem))] rounded-2xl bg-white/90 p-5 shadow-xl shadow-[#11375b]/15 backdrop-blur-md [animation-delay:.25s]">
            <span className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-[#11375b] text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            <h2 className="pr-10 font-serif text-2xl font-semibold leading-tight text-[#11375b]">
              {tr("Your Fleet,", "আপনার ব্যবসা,")}{" "}
              <span className="mx-0.5 inline-grid h-7 w-10 translate-y-0.5 place-items-center rounded-full bg-[#14b8a6]/15 align-baseline">
                <Truck className="h-4 w-4 text-[#14b8a6]" />
              </span>{" "}
              {tr("Your Control", "আপনার কন্ট্রোল")}
            </h2>
            <p className="mt-2 text-[13px] leading-5 text-slate-600">
              {tr(
                "Trips, fuel, drivers and profit per vehicle — everything in one place.",
                "ট্রিপ, ফুয়েল, ড্রাইভার আর প্রতি গাড়ির লাভ-ক্ষতি — সব এক জায়গায়।",
              )}
            </p>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex -space-x-1.5">
                {["#11375b", "#14b8a6", "#0f8f7f"].map((bg, i) => (
                  <span
                    key={bg}
                    className="grid h-7 w-7 place-items-center rounded-full text-[10px] font-bold text-white ring-2 ring-white"
                    style={{ background: bg }}
                  >
                    {["MA", "RK", "SH"][i]}
                  </span>
                ))}
                <span className="grid h-7 place-items-center rounded-full bg-[#14b8a6] px-2 text-[10px] font-bold text-white ring-2 ring-white">
                  100+
                </span>
              </div>
              <span className="text-[11px] font-medium text-slate-500">{tr("fleet operators", "ফ্লিট অপারেটর")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FormAlert({ children }) {
  if (!children) return null;
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

/**
 * Uncontrolled input (keeps Avro / IME input safe) with the video's states:
 * idle → focus ring → valid (teal tint + check) / error (red tint + cross).
 */
export function TextField({ id, label, icon: Icon, type = "text", error, valid = false, hint, className = "", ...props }) {
  const [reveal, setReveal] = useState(false);
  const isPassword = type === "password";
  const state = error ? "error" : valid ? "valid" : "idle";

  const box = {
    idle: "border-slate-200 bg-white focus-within:border-[#14b8a6] focus-within:ring-4 focus-within:ring-[#14b8a6]/15",
    valid: "border-[#14b8a6]/70 bg-[#14b8a6]/[0.07] focus-within:ring-4 focus-within:ring-[#14b8a6]/15",
    error: "border-red-300 bg-red-50/60 focus-within:ring-4 focus-within:ring-red-200/60",
  }[state];

  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-[#11375b]">
        {label}
      </label>
      <div className={`flex h-12 items-center gap-2 rounded-xl border pl-3.5 pr-1.5 transition-all duration-200 ${box}`}>
        {Icon && (
          <Icon
            className={`h-[18px] w-[18px] shrink-0 transition-colors ${state === "valid" ? "text-[#14b8a6]" : state === "error" ? "text-red-400" : "text-slate-400"}`}
          />
        )}
        <input
          id={id}
          name={id}
          type={isPassword && reveal ? "text" : type}
          aria-invalid={state === "error" || undefined}
          aria-describedby={describedBy}
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-[#11375b] outline-none placeholder:text-slate-400 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setReveal((v) => !v)}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-[#11375b]"
            aria-label={reveal ? "Hide password" : "Show password"}
          >
            {reveal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
        {state !== "idle" && (
          <span
            key={state}
            className={`tm-pop grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white ${state === "valid" ? "bg-[#14b8a6]" : "bg-red-400"}`}
            aria-hidden="true"
          >
            {state === "valid" ? <Check className="h-4 w-4" strokeWidth={3} /> : <X className="h-4 w-4" strokeWidth={3} />}
          </span>
        )}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Round submit button from the video: 👋 waves while the form is incomplete,
 * turns into 🤝 once every field is valid, shakes on an invalid attempt.
 */
export function SubmitButton({ loading, loadingText, ready = false, shake = 0, children }) {
  return (
    <div className="flex flex-col items-center pt-2">
      <button
        type="submit"
        disabled={loading}
        aria-label={typeof children === "string" ? children : undefined}
        className="group flex flex-col items-center gap-2 outline-none disabled:cursor-wait"
      >
        <span
          key={shake}
          className={`grid h-[72px] w-[72px] place-items-center rounded-full border-2 text-3xl transition-all duration-300 group-hover:-translate-y-0.5 group-focus-visible:ring-4 group-focus-visible:ring-[#14b8a6]/30 ${
            shake ? "tm-shake" : ""
          } ${
            ready || loading
              ? "border-[#14b8a6] bg-[#14b8a6]/10 shadow-lg shadow-[#14b8a6]/25"
              : shake
                ? "border-red-300 bg-red-50"
                : "border-slate-200 bg-white group-hover:border-[#14b8a6]/60"
          }`}
        >
          {loading ? (
            <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-[#14b8a6]/25 border-t-[#14b8a6]" />
          ) : ready ? (
            <span key="ready" className="tm-pop">🤝</span>
          ) : (
            <span className="tm-wave">👋</span>
          )}
        </span>
        <span className={`text-sm font-semibold transition-colors ${ready ? "text-[#14b8a6]" : "text-[#11375b]"}`}>
          {loading ? loadingText : children}
        </span>
      </button>
    </div>
  );
}
