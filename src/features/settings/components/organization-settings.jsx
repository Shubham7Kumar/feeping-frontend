"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/context/auth-context";
import {
  getOrganizationSettings,
  updateOrganizationSettings,
} from "../settings.api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function OrganizationSettings() {
  const { user, status: authStatus } = useAuth();

  const isOwner = user?.role === "owner";

  const [organization, setOrganization] = useState(null);
  const [name, setName] = useState("");
  const [timezone, setTimezone] = useState("Asia/Kolkata");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (authStatus !== "authenticated") return;

    const controller = new AbortController();

    async function loadSettings() {
      try {
        setLoading(true);
        setError("");

        const data = await getOrganizationSettings({
          signal: controller.signal,
        });

        const result = data.organization;

        setOrganization(result);
        setName(result.name || "");
        setTimezone(result.timezone || "Asia/Kolkata");
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to load organization settings.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadSettings();

    return () => controller.abort();
  }, [authStatus]);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!isOwner) return;

    const trimmedName = name.trim();
    const trimmedTimezone = timezone.trim();

    if (trimmedName.length < 2 || trimmedName.length > 150) {
      setError("Organization name must contain 2 to 150 characters.");
      return;
    }

    if (!trimmedTimezone) {
      setError("Timezone is required.");
      return;
    }

    setSaving(true);

    try {
      const updated = await updateOrganizationSettings({
        name: trimmedName,
        timezone: trimmedTimezone,
      });

      const result = updated.organization;

      setOrganization(result);
      setName(result.name);
      setTimezone(result.timezone);
      setSuccess("Organization settings updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update organization settings.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8">
          <p className="text-sm text-muted-foreground">
            Loading organization settings...
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!organization && error) {
    return (
      <Card>
        <CardContent className="py-6">
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Organization settings</CardTitle>
        <CardDescription>
          Manage your coaching organization details and regional settings.
          {!isOwner && " Only organization owners can make changes."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="organization-name">Organization name</Label>
            <Input
              id="organization-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={!isOwner}
              maxLength={150}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="organization-timezone">Timezone</Label>
            <Input
              id="organization-timezone"
              value={timezone}
              onChange={(event) => setTimezone(event.target.value)}
              disabled={!isOwner}
              placeholder="Asia/Kolkata"
              required
            />
            <p className="text-xs text-muted-foreground">
              Use an IANA timezone, for example Asia/Kolkata or UTC. Invoice
              dates and reminders depend on this setting.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="receipt-prefix">Receipt prefix</Label>
            <Input
              id="receipt-prefix"
              value={organization?.receipt_prefix || ""}
              disabled
              readOnly
            />
            <p className="text-xs text-muted-foreground">
              Receipt prefix is currently read-only.
            </p>
          </div>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          {success && (
            <p role="status" className="text-sm text-green-600">
              {success}
            </p>
          )}

          {isOwner && (
            <div className="flex justify-end">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save organization"}
              </Button>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
