import { useState, useCallback, useEffect } from "react";
import {
  Page,
  Layout,
  Card,
  FormLayout,
  TextField,
  Select,
  Button,
  Banner,
  Text,
} from "@shopify/polaris";
import { useAuthenticatedFetch } from "../hooks";

export default function Settings() {
  const fetch = useAuthenticatedFetch();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [banner, setBanner] = useState(null);

  const [settings, setSettings] = useState({
    whatsappProvider: "DUMMY",
    whatsappGroupId: "",
    twilioSid: "",
    twilioToken: "",
    twilioFrom: "",
    telegramBotToken: "",
    reportTime: "08:00",
    timezone: "UTC",
  });

  const fetchSettings = useCallback(async () => {
    setIsLoading(true);
    const response = await fetch("/api/settings");
    if (response.ok) {
      const data = await response.json();
      setSettings(data);
    }
    setIsLoading(false);
  }, [fetch]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleSave = async () => {
    setIsSaving(true);
    const response = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });

    if (response.ok) {
      setBanner({ status: "success", message: "Settings saved successfully" });
    } else {
      setBanner({ status: "critical", message: "Failed to save settings" });
    }
    setIsSaving(false);
  };

  const triggerReport = async () => {
    const response = await fetch("/api/reports/trigger", { method: "POST" });
    if (response.ok) {
      alert("Report triggered! Check your messaging app.");
    } else {
      alert("Failed to trigger report.");
    }
  };

  const handleChange = (field) => (value) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  if (isLoading) return <Page title="Settings"><Text>Loading...</Text></Page>;

  return (
    <Page title="Settings">
      <Layout>
        <Layout.Section>
          {banner && (
            <Banner status={banner.status} onDismiss={() => setBanner(null)}>
              {banner.message}
            </Banner>
          )}
          <Card sectioned title="Messaging Configuration">
            <FormLayout>
              <Select
                label="Messaging Provider"
                options={[
                  { label: "Dummy (Console Log)", value: "DUMMY" },
                  { label: "Twilio WhatsApp", value: "TWILIO" },
                  { label: "Official WhatsApp API", value: "WHATSAPP" },
                  { label: "Telegram", value: "TELEGRAM" },
                ]}
                value={settings.whatsappProvider}
                onChange={handleChange("whatsappProvider")}
              />
              <TextField
                label="WhatsApp Group ID / Telegram Chat ID"
                value={settings.whatsappGroupId}
                onChange={handleChange("whatsappGroupId")}
                helpText="Where the daily report will be sent."
              />

              {settings.whatsappProvider === "TWILIO" && (
                <>
                  <TextField label="Twilio SID" value={settings.twilioSid} onChange={handleChange("twilioSid")} />
                  <TextField label="Twilio Token" value={settings.twilioToken} onChange={handleChange("twilioToken")} type="password" />
                  <TextField label="Twilio From Number" value={settings.twilioFrom} onChange={handleChange("twilioFrom")} />
                </>
              )}

              {settings.whatsappProvider === "TELEGRAM" && (
                <TextField
                    label="Telegram Bot Token"
                    value={settings.telegramBotToken}
                    onChange={handleChange("telegramBotToken")}
                    type="password"
                />
              )}
            </FormLayout>
          </Card>

          <Card sectioned title="Schedule Configuration">
            <FormLayout>
              <Stack distribution="fill">
                <TextField
                  label="Report Time (HH:mm)"
                  value={settings.reportTime}
                  onChange={handleChange("reportTime")}
                  placeholder="08:00"
                />
                <TextField
                  label="Timezone"
                  value={settings.timezone}
                  onChange={handleChange("timezone")}
                  helpText="e.g. UTC, Asia/Kolkata, America/New_York"
                />
              </Stack>
            </FormLayout>
          </Card>

          <Stack distribution="equalSpacing">
            <Button onClick={triggerReport}>Send Test Report Now</Button>
            <Button primary loading={isSaving} onClick={handleSave}>Save Settings</Button>
          </Stack>
        </Layout.Section>
      </Layout>
    </Page>
  );
}

function Stack({ children, distribution }) {
    return <div style={{ display: 'flex', gap: '1rem', justifyContent: distribution === 'equalSpacing' ? 'space-between' : 'flex-start' }}>{children}</div>
}
