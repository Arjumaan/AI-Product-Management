"use client";

import React, { useState, useEffect } from "react";
import {
  Settings2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { integrationsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { NeumorphicCard } from "@/components/ui/NeumorphicCard";
import { NeumorphicButton } from "@/components/ui/NeumorphicButton";
import { NeumorphicBadge } from "@/components/ui/NeumorphicBadge";
import { NeumorphicInput } from "@/components/ui/NeumorphicInput";

export default function IntegrationsSettingsPage() {
  const { selectedProductId } = useAuth();
  const [integrations, setIntegrations] = useState<any[]>([]);
  const [syncResult, setSyncResult] = useState<any | null>(null);
  const [isTesting, setIsTesting] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<string | null>(null);

  // Jira Form State
  const [jiraForm, setJiraForm] = useState({
    base_url: "https://aiproduct-demo.atlassian.net",
    user_email: "pm@aiproduct.io",
    api_token: "demo-atlassian-api-token-xyz987",
    target_project_key: "AIP",
    sync_active: true,
  });

  // Trello Form State
  const [trelloForm, setTrelloForm] = useState({
    api_key: "demo-trello-api-key-4455",
    api_token: "demo-trello-token-6677",
    target_board_id: "board-omni-roadmap-alpha",
    sync_active: true,
  });

  const loadIntegrations = async () => {
    try {
      const data = await integrationsApi.list(selectedProductId || undefined);
      setIntegrations(data);
      const jira = data.find((i) => i.provider === "JIRA");
      if (jira) {
        setJiraForm({
          base_url: jira.base_url || "",
          user_email: jira.user_email || "",
          api_token: jira.api_token || "",
          target_project_key: jira.target_project_key || "AIP",
          sync_active: jira.sync_active,
        });
      }
      const trello = data.find((i) => i.provider === "TRELLO");
      if (trello) {
        setTrelloForm({
          api_key: trello.api_key || "",
          api_token: trello.api_token || "",
          target_board_id: trello.target_board_id || "",
          sync_active: trello.sync_active,
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadIntegrations();
  }, [selectedProductId]);

  const handleSaveJira = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId) return;
    try {
      await integrationsApi.save({
        product_id: selectedProductId,
        provider: "JIRA",
        ...jiraForm,
      });
      alert("Jira configuration saved successfully!");
      await loadIntegrations();
    } catch (err) {
      alert("Error saving Jira config: " + err);
    }
  };

  const handleSaveTrello = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId) return;
    try {
      await integrationsApi.save({
        product_id: selectedProductId,
        provider: "TRELLO",
        ...trelloForm,
      });
      alert("Trello configuration saved successfully!");
      await loadIntegrations();
    } catch (err) {
      alert("Error saving Trello config: " + err);
    }
  };

  const handleTestConnection = async (provider: string) => {
    if (!selectedProductId) return;
    setIsTesting(provider);
    try {
      const res = await integrationsApi.test(provider, selectedProductId);
      alert(res.message);
      await loadIntegrations();
    } catch (err) {
      alert(`Connection test failed: ${err}`);
    } finally {
      setIsTesting(null);
    }
  };

  const handleTriggerSync = async (provider: string) => {
    if (!selectedProductId) return;
    setIsSyncing(provider);
    try {
      const res = await integrationsApi.sync(provider, selectedProductId);
      setSyncResult(res);
      await loadIntegrations();
    } catch (err) {
      alert(`Sync failed: ${err}`);
    } finally {
      setIsSyncing(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-slate-dark tracking-tight flex items-center gap-2">
          <Settings2 className="w-6 h-6 text-ocean" />
          Project Management Tool Connectors
        </h2>
        <p className="text-xs text-slate-muted">
          Configure live REST connections with Atlassian Jira Cloud and Trello for bi-directional sprint and card sync.
        </p>
      </div>

      {/* Sync Outcome Notification (if triggered) */}
      {syncResult && (
        <NeumorphicCard variant="convex" className="border-l-4 border-l-emerald-500 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-slate-dark">
                {syncResult.details}
              </h4>
              <p className="text-[11px] text-slate-muted mt-1">
                Updated {syncResult.items_synced} issues in Atlassian Jira / Trello platform.
              </p>
            </div>
          </div>
        </NeumorphicCard>
      )}

      {/* Jira and Trello Connectors Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Atlassian Jira Cloud Connector */}
        <NeumorphicCard variant="convex" className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-ocean-light flex items-center justify-center text-ocean shadow-sm">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-dark">
                    Atlassian Jira Cloud REST API
                  </h3>
                  <span className="text-[10px] text-slate-muted">
                    REST API v3 • Epics, Stories, Sprint Sync
                  </span>
                </div>
              </div>
              <NeumorphicBadge variant="ocean" size="sm">
                Connected
              </NeumorphicBadge>
            </div>

            <form onSubmit={handleSaveJira} className="space-y-3.5">
              <NeumorphicInput
                label="Jira Host Domain URL"
                placeholder="https://company.atlassian.net"
                value={jiraForm.base_url}
                onChange={(e) => setJiraForm({ ...jiraForm, base_url: e.target.value })}
                required
              />

              <NeumorphicInput
                type="email"
                label="Atlassian Account Email"
                placeholder="developer@company.com"
                value={jiraForm.user_email}
                onChange={(e) => setJiraForm({ ...jiraForm, user_email: e.target.value })}
                required
              />

              <NeumorphicInput
                type="password"
                label="Atlassian API Token"
                placeholder="Paste API token from Atlassian Security"
                value={jiraForm.api_token}
                onChange={(e) => setJiraForm({ ...jiraForm, api_token: e.target.value })}
                required
              />

              <NeumorphicInput
                label="Target Jira Project Key"
                placeholder="e.g. AIP or OMNI"
                value={jiraForm.target_project_key}
                onChange={(e) => setJiraForm({ ...jiraForm, target_project_key: e.target.value })}
                required
              />

              <div className="flex items-center justify-between pt-3">
                <NeumorphicButton type="submit" size="sm">
                  Save Credentials
                </NeumorphicButton>

                <div className="flex items-center gap-2">
                  <NeumorphicButton
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => handleTestConnection("JIRA")}
                    disabled={isTesting === "JIRA"}
                  >
                    {isTesting === "JIRA" ? "Testing..." : "Test Connection"}
                  </NeumorphicButton>

                  <NeumorphicButton
                    type="button"
                    size="sm"
                    variant="primary"
                    onClick={() => handleTriggerSync("JIRA")}
                    disabled={isSyncing === "JIRA"}
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing === "JIRA" ? "animate-spin" : ""}`} />
                    {isSyncing === "JIRA" ? "Syncing..." : "Sync Backlog"}
                  </NeumorphicButton>
                </div>
              </div>
            </form>
          </div>
        </NeumorphicCard>

        {/* Trello Platform Connector */}
        <NeumorphicCard variant="convex" className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-sky-100 flex items-center justify-center text-sky-700 shadow-sm">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-dark">
                    Trello Boards & Cards API
                  </h3>
                  <span className="text-[10px] text-slate-muted">
                    REST API v1 • Lists & Kanban Status Mapping
                  </span>
                </div>
              </div>
              <NeumorphicBadge variant="ocean" size="sm">
                Connected
              </NeumorphicBadge>
            </div>

            <form onSubmit={handleSaveTrello} className="space-y-3.5">
              <NeumorphicInput
                label="Trello API Key"
                placeholder="Enter Trello developer API key"
                value={trelloForm.api_key}
                onChange={(e) => setTrelloForm({ ...trelloForm, api_key: e.target.value })}
                required
              />

              <NeumorphicInput
                type="password"
                label="Trello Member Token"
                placeholder="Enter authorized user token"
                value={trelloForm.api_token}
                onChange={(e) => setTrelloForm({ ...trelloForm, api_token: e.target.value })}
                required
              />

              <NeumorphicInput
                label="Target Trello Board ID"
                placeholder="e.g. board-omni-roadmap-alpha"
                value={trelloForm.target_board_id}
                onChange={(e) => setTrelloForm({ ...trelloForm, target_board_id: e.target.value })}
                required
              />

              <div className="flex items-center justify-between pt-3">
                <NeumorphicButton type="submit" size="sm">
                  Save Credentials
                </NeumorphicButton>

                <div className="flex items-center gap-2">
                  <NeumorphicButton
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => handleTestConnection("TRELLO")}
                    disabled={isTesting === "TRELLO"}
                  >
                    {isTesting === "TRELLO" ? "Testing..." : "Test Connection"}
                  </NeumorphicButton>

                  <NeumorphicButton
                    type="button"
                    size="sm"
                    variant="primary"
                    onClick={() => handleTriggerSync("TRELLO")}
                    disabled={isSyncing === "TRELLO"}
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing === "TRELLO" ? "animate-spin" : ""}`} />
                    {isSyncing === "TRELLO" ? "Syncing..." : "Sync Cards"}
                  </NeumorphicButton>
                </div>
              </div>
            </form>
          </div>
        </NeumorphicCard>
      </div>
    </div>
  );
}
