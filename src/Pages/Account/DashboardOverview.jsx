import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck, Headset, PackageCheck } from "lucide-react";
import { useCustomerAuth, useTr } from "../../shared/CustomerAuthContext";
import { formatPublishedDate } from "../../shared/blogUtils";
import { PageTitle, Panel } from "./DashboardLayout";

export default function DashboardOverview() {
  const tr = useTr();
  const { customer } = useCustomerAuth();
  const isBangla = tr(false, true);

  const details = [
    [tr("Email", "ইমেইল"), customer.email],
    [tr("Mobile", "মোবাইল"), customer.phone],
    [tr("Company", "কোম্পানি"), customer.company],
    [tr("Vehicles", "গাড়ির সংখ্যা"), customer.fleetSize],
    [tr("Address", "ঠিকানা"), customer.address],
    [tr("Member since", "সদস্য হয়েছেন"), formatPublishedDate(customer.memberSince, isBangla)],
  ];

  const actions = [
    {
      to: "/package-pricing",
      icon: PackageCheck,
      title: tr("Choose a package", "প্যাকেজ বেছে নিন"),
      text: tr("Compare plans and pick the right one for your fleet.", "প্ল্যান তুলনা করে আপনার ফ্লিটের জন্য সঠিকটি নিন।"),
    },
    {
      to: "/contact-us",
      icon: CalendarCheck,
      title: tr("Book a free demo", "ফ্রি ডেমো বুক করুন"),
      text: tr("See Tramessy working with your own trips and vehicles.", "আপনার নিজের ট্রিপ ও গাড়ি দিয়ে ট্রামেসি দেখুন।"),
    },
    {
      to: "/contact-us",
      icon: Headset,
      title: tr("Talk to support", "সাপোর্টে কথা বলুন"),
      text: tr("Questions about setup, billing or features? We're here.", "সেটআপ, বিল বা ফিচার নিয়ে প্রশ্ন? আমরা আছি।"),
    },
  ];

  return (
    <>
      <PageTitle
        title={tr(`Hello, ${customer.name.split(" ")[0]}`, `স্বাগতম, ${customer.name.split(" ")[0]}`)}
        description={tr("Your Tramessy account at a glance.", "এক নজরে আপনার ট্রামেসি অ্যাকাউন্ট।")}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {actions.map(({ to, icon: Icon, title, text }) => (
          <Link
            key={title}
            to={to}
            className="group rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-secondary"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 flex items-center gap-1.5 font-semibold text-slate-900">
              {title}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6">
        <Panel
          title={tr("Account details", "অ্যাকাউন্টের তথ্য")}
          action={
            <Link to="/dashboard/profile" className="text-sm font-semibold text-primary hover:underline">
              {tr("Edit", "এডিট")}
            </Link>
          }
        >
          <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
                <dd className="mt-1 break-words text-slate-900">{value || "—"}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>
    </>
  );
}
