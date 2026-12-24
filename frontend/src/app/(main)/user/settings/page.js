import SettingsHeader from "@/components/main/user/settings/SettingsHeader";
import ProfileFormCard from "@/components/main/user/settings/ProfileFormCard";
import ChangePasswordCard from "@/components/main/user/settings/ChangePasswordCard";

export default function SettingsPage() {
  return (
    <main className="min-h-screen bg-[#fcfbf7] px-4 py-10 md:px-10 lg:px-16">
      <div className="max-w-7xl mx-auto">
        <SettingsHeader />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Left Column */}
          <ProfileFormCard />

          {/* Right Column (Stacked Cards) */}
          <div className="flex flex-col gap-6">
            <ChangePasswordCard />
          </div>
        </div>
      </div>
    </main>
  );
}
