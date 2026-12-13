import { useState } from "react";
import { Building2, Lock, MapPin, Phone, Truck, User } from "lucide-react";
import { FormAlert, SubmitButton, TextField } from "../../components/Account/AccountUi";
import { useCustomerAuth, useTr } from "../../shared/CustomerAuthContext";
import { updateCustomerPassword, updateCustomerProfile } from "../../shared/customerAuth";
import { PageTitle, Panel } from "./DashboardLayout";

const PROFILE_FIELDS = ["name", "phone", "company", "address", "fleet_size"];
const PASSWORD_FIELDS = ["current_password", "password", "password_confirmation"];

function readForm(form, fields) {
  const data = new FormData(form);
  return Object.fromEntries(fields.map((field) => [field, String(data.get(field) || "").trim()]));
}

export default function DashboardProfile() {
  const tr = useTr();
  const { customer } = useCustomerAuth();
  const required = tr("This field is required.", "এই ঘরটি পূরণ করুন।");

  const [profileState, setProfileState] = useState({ saving: false, message: "", error: "", fieldErrors: {} });
  const [passwordState, setPasswordState] = useState({ saving: false, message: "", error: "", fieldErrors: {} });

  const saveProfile = async (event) => {
    event.preventDefault();
    const details = readForm(event.currentTarget, PROFILE_FIELDS);
    const missing = PROFILE_FIELDS.filter((field) => !details[field]);
    if (missing.length) {
      setProfileState({ saving: false, message: "", error: "", fieldErrors: Object.fromEntries(missing.map((f) => [f, required])) });
      return;
    }

    setProfileState({ saving: true, message: "", error: "", fieldErrors: {} });
    try {
      await updateCustomerProfile({ ...details, fleet_size: Number(details.fleet_size) });
      setProfileState({ saving: false, message: tr("Profile saved.", "প্রোফাইল সেভ হয়েছে।"), error: "", fieldErrors: {} });
    } catch (error) {
      setProfileState({ saving: false, message: "", error: error.message, fieldErrors: error.fieldErrors || {} });
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const passwords = readForm(form, PASSWORD_FIELDS);
    const missing = PASSWORD_FIELDS.filter((field) => !passwords[field]);
    if (missing.length) {
      setPasswordState({ saving: false, message: "", error: "", fieldErrors: Object.fromEntries(missing.map((f) => [f, required])) });
      return;
    }
    if (passwords.password !== passwords.password_confirmation) {
      setPasswordState({ saving: false, message: "", error: "", fieldErrors: { password_confirmation: tr("Passwords do not match.", "পাসওয়ার্ড মিলছে না।") } });
      return;
    }

    setPasswordState({ saving: true, message: "", error: "", fieldErrors: {} });
    try {
      await updateCustomerPassword(passwords);
      form.reset();
      setPasswordState({
        saving: false,
        message: tr("Password changed. Other devices have been signed out.", "পাসওয়ার্ড বদলানো হয়েছে। অন্য সব ডিভাইস থেকে লগ আউট করা হয়েছে।"),
        error: "",
        fieldErrors: {},
      });
    } catch (error) {
      setPasswordState({ saving: false, message: "", error: error.message, fieldErrors: error.fieldErrors || {} });
    }
  };

  return (
    <>
      <PageTitle
        title={tr("Profile & password", "প্রোফাইল ও পাসওয়ার্ড")}
        description={tr("Keep your contact details up to date so we can reach you.", "আপনার তথ্য হালনাগাদ রাখুন, যাতে আমরা যোগাযোগ করতে পারি।")}
      />

      <div className="space-y-6">
        <Panel title={tr("Profile", "প্রোফাইল")}>
          <form onSubmit={saveProfile} noValidate className="space-y-5">
            <FormAlert tone="success">{profileState.message}</FormAlert>
            <FormAlert>{profileState.error}</FormAlert>
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField id="name" label={tr("Full name", "পুরো নাম")} icon={User} defaultValue={customer.name ?? ""} error={profileState.fieldErrors.name} />
              <TextField id="phone" label={tr("Mobile number", "মোবাইল নম্বর")} icon={Phone} type="tel" defaultValue={customer.phone ?? ""} error={profileState.fieldErrors.phone} />
              <TextField id="company" label={tr("Company name", "কোম্পানির নাম")} icon={Building2} defaultValue={customer.company ?? ""} error={profileState.fieldErrors.company} />
              <TextField id="fleet_size" label={tr("Vehicles", "গাড়ির সংখ্যা")} icon={Truck} type="number" min="1" defaultValue={customer.fleetSize ?? ""} error={profileState.fieldErrors.fleet_size} />
            </div>
            <TextField id="address" label={tr("Address", "ঠিকানা")} icon={MapPin} defaultValue={customer.address ?? ""} error={profileState.fieldErrors.address} />
            <TextField
              id="email-readonly"
              label={tr("Email (used to sign in)", "ইমেইল (সাইন ইনের জন্য)")}
              defaultValue={customer.email ?? ""}
              disabled
              hint={tr("To change your email, contact support.", "ইমেইল বদলাতে সাপোর্টে যোগাযোগ করুন।")}
            />
            <div className="sm:w-48">
              <SubmitButton loading={profileState.saving} loadingText={tr("Saving…", "সেভ হচ্ছে…")}>
                {tr("Save profile", "প্রোফাইল সেভ করুন")}
              </SubmitButton>
            </div>
          </form>
        </Panel>

        <Panel title={tr("Change password", "পাসওয়ার্ড বদলান")}>
          <form onSubmit={savePassword} noValidate className="space-y-5">
            <FormAlert tone="success">{passwordState.message}</FormAlert>
            <FormAlert>{passwordState.error}</FormAlert>
            <TextField id="current_password" label={tr("Current password", "বর্তমান পাসওয়ার্ড")} icon={Lock} type="password" autoComplete="current-password" error={passwordState.fieldErrors.current_password} />
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField id="password" label={tr("New password", "নতুন পাসওয়ার্ড")} icon={Lock} type="password" autoComplete="new-password" hint={tr("At least 8 characters", "কমপক্ষে ৮ অক্ষর")} error={passwordState.fieldErrors.password} />
              <TextField id="password_confirmation" label={tr("Confirm new password", "নতুন পাসওয়ার্ড আবার লিখুন")} icon={Lock} type="password" autoComplete="new-password" error={passwordState.fieldErrors.password_confirmation} />
            </div>
            <div className="sm:w-48">
              <SubmitButton loading={passwordState.saving} loadingText={tr("Updating…", "আপডেট হচ্ছে…")}>
                {tr("Update password", "পাসওয়ার্ড আপডেট করুন")}
              </SubmitButton>
            </div>
          </form>
        </Panel>
      </div>
    </>
  );
}
