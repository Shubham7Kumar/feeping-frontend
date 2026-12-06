
import ProfileSettings from "@/features/settings/components/profile-settings";
import OrganizationSettings from "@/features/settings/components/organization-settings";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your account and organization preferences.
        </p>
      </div>

      <ProfileSettings />

      <OrganizationSettings />
    </div>
  );
}
