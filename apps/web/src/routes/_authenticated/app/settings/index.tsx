import { createFileRoute } from "@tanstack/react-router";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";

import { GeneralTab } from "./-components/general-tab";
import { BrandingTab } from "./-components/branding-tab";
import { ContactsTab } from "./-components/contacts-tab";
import { PreferencesTab } from "./-components/preferences-tab";
import { BankAccountsTab } from "./-components/bank-accounts-tab";

export const Route = createFileRoute("/_authenticated/app/settings/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <section className="space-y-6 p-4">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your academy workspace configuration.
        </p>
      </div>

      <div>
        <Tabs
          defaultValue="general"
          orientation="horizontal"
          className="flex flex-col items-start gap-6"
        >
          <TabsList>
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="branding">Branding</TabsTrigger>
            <TabsTrigger value="contacts">Contacts</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
            <TabsTrigger value="payouts">Bank Accounts</TabsTrigger>
          </TabsList>

          <TabsContent value="general">
            <GeneralTab />
          </TabsContent>

          <TabsContent value="branding">
            <BrandingTab />
          </TabsContent>

          <TabsContent value="contacts">
            <ContactsTab />
          </TabsContent>

          <TabsContent value="preferences">
            <PreferencesTab />
          </TabsContent>

          <TabsContent value="payouts">
            <BankAccountsTab />
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
