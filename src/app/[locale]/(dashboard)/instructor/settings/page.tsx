import Topbar from "@/components/instructor/top-bar";
import AccountSettings from "../account-setting";
import SocialProfile from "../social-profile";
import Notifications from "../notifications";
import ChangePassword from "../change-password";


export default function InstructorSettingsPage() {
  return (
    <>
        {/* <Topbar title="Settings" /> */}

      <main className="flex-1 space-y-6 p-8">
        <AccountSettings />
      
        <SocialProfile />
        <div className="grid gap-6 lg:grid-cols-2">
          <Notifications />
          <ChangePassword />
        </div>
      </main>

    </>
  );
}