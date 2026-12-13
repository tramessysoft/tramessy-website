import { Navigate, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { LayoutDashboard, Loader2, LogOut, UserRound } from "lucide-react";
import { useCustomerAuth, useTr } from "../../shared/CustomerAuthContext";
import { getInitials } from "../../shared/blogUtils";

/**
 * Customer dashboard shell. Only signed-in customers get in; everyone else goes to /signin
 * and comes back here after logging in.
 */
export default function DashboardLayout() {
  const tr = useTr();
  const location = useLocation();
  const navigate = useNavigate();
  const { customer, checking, logout } = useCustomerAuth();

  if (!customer && checking) {
    return (
      <div className="flex min-h-screen items-center justify-center pt-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" aria-label="Loading" />
      </div>
    );
  }

  if (!customer) {
    return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  }

  const links = [
    { to: "/dashboard", label: tr("Overview", "ওভারভিউ"), icon: LayoutDashboard, end: true },
    { to: "/dashboard/profile", label: tr("Profile & password", "প্রোফাইল ও পাসওয়ার্ড"), icon: UserRound },
  ];

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <>
      <Helmet>
        <title>{tr("My account | Tramessy", "আমার অ্যাকাউন্ট | Tramessy")}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="min-h-screen bg-slate-50 pb-20 pt-28 text-left">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[15rem_1fr]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
                {getInitials(customer.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">{customer.name}</p>
                <p className="truncate text-xs text-slate-500">{customer.company || customer.email}</p>
              </div>
            </div>

            <nav className="mt-4 flex gap-1 overflow-x-auto lg:flex-col" aria-label={tr("Account", "অ্যাকাউন্ট")}>
              {links.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive ? "bg-primary text-white" : "text-slate-600 hover:bg-white hover:text-slate-900"
                    }`
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={handleLogout}
                className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {tr("Log out", "লগ আউট")}
              </button>
            </nav>
          </aside>

          <main className="min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
}

export function PageTitle({ title, description }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
      {description && <p className="mt-1 text-slate-600">{description}</p>}
    </div>
  );
}

export function Panel({ title, children, action }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      {title && (
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-900">{title}</h2>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}
