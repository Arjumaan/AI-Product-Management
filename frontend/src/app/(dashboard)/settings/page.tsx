"use client";

import React, { useState, useEffect } from "react";
import {
  Trello,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Zap,
  Key,
  Lock,
  Layers,
  ArrowRight,
  Info,
  Users,
  GitBranch,
} from "lucide-react";
import { integrationsApi, trelloApi, authApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { NeumorphicCard } from "@/components/ui/NeumorphicCard";
import { NeumorphicButton } from "@/components/ui/NeumorphicButton";
import { NeumorphicBadge } from "@/components/ui/NeumorphicBadge";
import { NeumorphicInput } from "@/components/ui/NeumorphicInput";

export default function TrelloSettingsPage() {
  const { selectedProductId, products, role } = useAuth();
  const [activeTab, setActiveTab] = useState<"trello" | "jira" | "team">("trello");
  const [syncResult, setSyncResult] = useState<any | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<any | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [jiraForm, setJiraForm] = useState({
    base_url: "https://omniai-team.atlassian.net",
    user_email: "pm@aiproduct.io",
    target_project_key: "OMNI",
    api_token: "",
    sync_active: true,
  });

  const [trelloForm, setTrelloForm] = useState({
    client_id: "9jFmgEeXkUDm7XvRBMyPgyQLNRO2y4BM",
    api_key: "a8a32dfe831a8c34c9656624abacdd20",
    client_secret: "0cb6f8af96d998f022790fed5c891ab748598ee50bbd61c6376f98f6f42903de",
    api_token: "ATTAbcc00adb7a38123f753b2bce62280966c66588b0a87d86b4b464cc5cc0620565EB93F191",
    target_board_id: "0JTZpSUb",
    sync_active: true,
  });

  const loadConfig = async () => {
    try {
      const [trelloData, jiraData, userList] = await Promise.all([
        integrationsApi.get(selectedProductId || undefined, "TRELLO"),
        integrationsApi.get(selectedProductId || undefined, "JIRA"),
        authApi.listUsers(),
      ]);
      if (trelloData && trelloData.length > 0) {
        const cfg = trelloData[0];
        setTrelloForm({
          client_id: cfg.client_id || "9jFmgEeXkUDm7XvRBMyPgyQLNRO2y4BM",
          api_key: cfg.api_key || "a8a32dfe831a8c34c9656624abacdd20",
          client_secret: cfg.client_secret || "0cb6f8af96d998f022790fed5c891ab748598ee50bbd61c6376f98f6f42903de",
          api_token: cfg.api_token || "ATTAbcc00adb7a38123f753b2bce62280966c66588b0a87d86b4b464cc5cc0620565EB93F191",
          target_board_id: cfg.target_board_id || "0JTZpSUb",
          sync_active: cfg.sync_active ?? true,
        });
      }
      if (jiraData && jiraData.length > 0) {
        const j = jiraData[0];
        setJiraForm({
          base_url: j.base_url || "https://omniai-team.atlassian.net",
          user_email: j.user_email || "pm@aiproduct.io",
          target_project_key: j.target_project_key || "OMNI",
          api_token: j.api_token || "",
          sync_active: j.sync_active ?? true,
        });
      }
      setUsers(userList || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveJira = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId) return;
    try {
      await integrationsApi.save({
        product_id: selectedProductId,
        provider: "JIRA",
        ...jiraForm,
      });
      setStatusMessage(`Jira Cloud configuration for Project [${jiraForm.target_project_key}] saved!`);
      setTimeout(() => setStatusMessage(null), 3500);
    } catch (err: any) {
      alert("Error saving Jira config: " + err.message);
    }
  };

  const handleTestJira = async () => {
    if (!selectedProductId) return;
    setIsTesting(true);
    try {
      const res = await integrationsApi.test(selectedProductId, "JIRA");
      setTestResult(res);
      setStatusMessage(res.message);
    } catch (err: any) {
      alert(`Jira test failed: ${err.message}`);
    } finally {
      setIsTesting(false);
    }
  };

  const handleSyncJira = async () => {
    if (!selectedProductId) return;
    setIsSyncing(true);
    try {
      const res = await integrationsApi.sync(selectedProductId, "JIRA");
      setSyncResult(res);
      setStatusMessage(res.details);
    } catch (err: any) {
      alert(`Jira sync failed: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await authApi.updateUserRole(userId, newRole);
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
      setStatusMessage(`Updated stakeholder role to ${newRole.replace("_", " ")}`);
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      alert("Role update failed: " + err.message);
    }
  };

  useEffect(() => {
    loadConfig();
  }, [selectedProductId]);

  const handleSaveTrello = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId) return;
    try {
      await trelloApi.save({
        product_id: selectedProductId,
        provider: "TRELLO",
        ...trelloForm,
      });
      setStatusMessage("Trello credentials and Board ID [0JTZpSUb] saved successfully!");
      setTimeout(() => setStatusMessage(null), 3500);
    } catch (err: any) {
      alert("Error saving Trello config: " + err.message);
    }
  };

  const handleTestConnection = async () => {
    if (!selectedProductId) return;
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await trelloApi.test(selectedProductId);
      setTestResult(res);
      setStatusMessage(res.message);
    } catch (err: any) {
      alert(`Connection test failed: ${err.message}`);
    } finally {
      setIsTesting(false);
    }
  };

  const handleTriggerSync = async () => {
    if (!selectedProductId) return;
    setIsSyncing(true);
    try {
      const res = await trelloApi.sync(selectedProductId);
      setSyncResult(res);
      setStatusMessage(res.details);
    } catch (err: any) {
      alert(`Sync failed: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const tokenAuthUrl = `https://trello.com/1/authorize?expiration=never&name=AI+Product+Management&scope=read,write&response_type=token&key=${trelloForm.api_key || "a8a32dfe831a8c34c9656624abacdd20"}`;
  const currentProductName = products.find((p) => p.id === selectedProductId)?.name || "Active Product";

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-dark tracking-tight flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-ocean/10 flex items-center justify-center text-ocean shadow-sm">
              <Trello className="w-5 h-5" />
            </div>
            Trello Integration Hub
          </h2>
          <p className="text-xs text-slate-muted mt-0.5">
            Synchronize roadmap initiatives, feature backlog, and sprint cards directly with your Trello board.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-[#E8EFF6] p-1 rounded-2xl shadow-neo-inset">
            <button
              type="button"
              onClick={() => setActiveTab("trello")}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                activeTab === "trello" ? "bg-white text-ocean shadow-neo-button" : "text-slate-muted"
              }`}
            >
              Trello
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("jira")}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                activeTab === "jira" ? "bg-white text-ocean shadow-neo-button" : "text-slate-muted"
              }`}
            >
              Jira Cloud
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("team")}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                activeTab === "team" ? "bg-white text-crimson shadow-neo-button" : "text-slate-muted"
              }`}
            >
              Team & RBAC
            </button>
          </div>
          <a
            href={`https://trello.com/b/${trelloForm.target_board_id || "0JTZpSUb"}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-ocean hover:text-ocean-dark shadow-sm transition-all"
          >
            <span>Open Trello Board [{trelloForm.target_board_id || "0JTZpSUb"}]</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Status Banner */}
      {statusMessage && (
        <NeumorphicCard variant="convex" className="border-l-4 border-l-ocean p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-ocean">
            <CheckCircle2 className="w-4 h-4 text-ocean shrink-0" />
            <span>{statusMessage}</span>
          </div>
        </NeumorphicCard>
      )}

      {activeTab === "jira" && (
        <NeumorphicCard variant="convex" className="p-6">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-200/60">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-ocean-light flex items-center justify-center text-ocean shadow-sm">
                <GitBranch className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-dark">
                  Atlassian Jira Cloud REST API v3
                </h3>
                <span className="text-[10px] text-slate-muted">
                  Sync epics & sprint stories for: <span className="font-semibold text-ocean">{currentProductName}</span>
                </span>
              </div>
            </div>
            <NeumorphicBadge variant="ocean" size="sm">
              Project {jiraForm.target_project_key}
            </NeumorphicBadge>
          </div>

          <form onSubmit={handleSaveJira} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <NeumorphicInput
                label="Jira Site URL"
                placeholder="https://your-domain.atlassian.net"
                value={jiraForm.base_url}
                onChange={(e) => setJiraForm({ ...jiraForm, base_url: e.target.value })}
                required
              />
              <NeumorphicInput
                label="Project Key"
                placeholder="e.g. OMNI"
                value={jiraForm.target_project_key}
                onChange={(e) => setJiraForm({ ...jiraForm, target_project_key: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <NeumorphicInput
                label="Atlassian Account Email"
                placeholder="pm@aiproduct.io"
                value={jiraForm.user_email}
                onChange={(e) => setJiraForm({ ...jiraForm, user_email: e.target.value })}
                required
              />
              <NeumorphicInput
                type="password"
                label="Jira API Token"
                placeholder="Paste Atlassian API token"
                value={jiraForm.api_token}
                onChange={(e) => setJiraForm({ ...jiraForm, api_token: e.target.value })}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <NeumorphicButton type="submit" variant="default" size="sm">
                Save Jira Config
              </NeumorphicButton>
              <div className="flex items-center gap-2">
                <NeumorphicButton type="button" size="sm" variant="ghost" onClick={handleTestJira} disabled={isTesting}>
                  {isTesting ? "Validating..." : "Test Jira Connection"}
                </NeumorphicButton>
                <NeumorphicButton type="button" size="sm" variant="danger" onClick={handleSyncJira} disabled={isSyncing}>
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
                  {isSyncing ? "Syncing..." : "Sync Jira Issues"}
                </NeumorphicButton>
              </div>
            </div>
          </form>
        </NeumorphicCard>
      )}

      {activeTab === "team" && (
        <NeumorphicCard variant="convex" className="p-6">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-200/60">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-crimson-light flex items-center justify-center text-crimson shadow-sm">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-dark">
                  Stakeholder Profiles & Role-Based Access Control (RBAC)
                </h3>
                <span className="text-[10px] text-slate-muted">
                  Manage permissions for Product Managers, Developers, Marketers, and Executives.
                </span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {users.map((u) => (
              <div key={u.id} className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-extrabold text-slate-dark">{u.full_name}</p>
                  <p className="text-xs text-slate-muted">{u.email}</p>
                  <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded ${u.is_verified ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                    {u.is_verified ? "Verified" : "Pending Verification"}
                  </span>
                </div>
                <div>
                  <select
                    value={u.role}
                    disabled={role !== "product_manager" && role !== "executive"}
                    onChange={(e) => handleRoleChange(u.id, e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-[#E8EFF6] text-xs font-bold text-slate-dark outline-none border border-white disabled:opacity-60"
                  >
                    <option value="product_manager">Product Manager</option>
                    <option value="developer">Developer</option>
                    <option value="marketer">Marketer</option>
                    <option value="executive">Executive</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </NeumorphicCard>
      )}

      {/* Main Grid */}
      {activeTab === "trello" && (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Configuration Form */}
        <NeumorphicCard variant="convex" className="lg:col-span-2 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-200/60">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-ocean-light flex items-center justify-center text-ocean shadow-sm">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-dark">
                    Trello REST API v1 Credentials
                  </h3>
                  <span className="text-[10px] text-slate-muted">
                    Scoped for initiative: <span className="font-semibold text-ocean">{currentProductName}</span>
                  </span>
                </div>
              </div>
              <NeumorphicBadge variant="ocean" size="sm">
                Board {trelloForm.target_board_id}
              </NeumorphicBadge>
            </div>

            <form onSubmit={handleSaveTrello} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <NeumorphicInput
                  label="API Key (Trello Developer Key)"
                  placeholder="Enter Trello developer API key"
                  value={trelloForm.api_key}
                  onChange={(e) => setTrelloForm({ ...trelloForm, api_key: e.target.value })}
                  required
                />

                <NeumorphicInput
                  label="Target Board ID / Shortlink"
                  placeholder="e.g. 0JTZpSUb"
                  value={trelloForm.target_board_id}
                  onChange={(e) => setTrelloForm({ ...trelloForm, target_board_id: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <NeumorphicInput
                  label="Client ID (OAuth Power-Up App ID)"
                  placeholder="Enter Trello Client ID"
                  value={trelloForm.client_id}
                  onChange={(e) => setTrelloForm({ ...trelloForm, client_id: e.target.value })}
                />

                <NeumorphicInput
                  type="password"
                  label="OAuth Client Secret"
                  placeholder="Enter Trello Client Secret"
                  value={trelloForm.client_secret}
                  onChange={(e) => setTrelloForm({ ...trelloForm, client_secret: e.target.value })}
                />
              </div>

              {/* Trello User Token with 1-click generator */}
              <div className="space-y-1.5 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-dark flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-ocean" />
                    Member Authorization Token
                  </label>
                  <a
                    href={tokenAuthUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-extrabold text-crimson hover:underline"
                  >
                    <span>Authorize & Generate Token (1-Click)</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <NeumorphicInput
                  type="password"
                  placeholder="Paste 64-char member token here (e.g. ATTA... or 4f8...)"
                  value={trelloForm.api_token}
                  onChange={(e) => setTrelloForm({ ...trelloForm, api_token: e.target.value })}
                />
                <p className="text-[10px] text-slate-muted">
                  Click the 1-click authorization link above &rarr; click <strong>Allow</strong> on Trello &rarr; paste the generated token here to enable live two-way card sync on your private board.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <NeumorphicButton type="submit" variant="default" size="sm">
                  Save Configuration
                </NeumorphicButton>

                <div className="flex items-center gap-2">
                  <NeumorphicButton
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={handleTestConnection}
                    disabled={isTesting}
                  >
                    {isTesting ? "Validating..." : "Test Connection"}
                  </NeumorphicButton>

                  <NeumorphicButton
                    type="button"
                    size="sm"
                    variant="danger"
                    onClick={handleTriggerSync}
                    disabled={isSyncing}
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
                    {isSyncing ? "Syncing..." : "Sync Cards Now"}
                  </NeumorphicButton>
                </div>
              </div>
            </form>
          </div>
        </NeumorphicCard>

        {/* Right 1 Col: Board Info & Mapping */}
        <div className="space-y-4">
          <NeumorphicCard variant="flat" className="p-5 border-t-4 border-t-ocean">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-black text-slate-dark uppercase tracking-wider">
                Configured Board Mapping
              </h3>
              <span className="text-[10px] text-ocean font-bold">Active</span>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100">
                <span className="text-slate-muted font-medium">Board ID</span>
                <span className="font-mono font-bold text-ocean">0JTZpSUb</span>
              </div>
              <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100">
                <span className="text-slate-muted font-medium">API Key</span>
                <span className="font-mono font-bold text-slate-dark">a8a32dfe...</span>
              </div>
              <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100">
                <span className="text-slate-muted font-medium">Client ID</span>
                <span className="font-mono font-bold text-slate-dark">9jFmgEeX...</span>
              </div>
              <div className="flex justify-between items-center text-xs py-1">
                <span className="text-slate-muted font-medium">Provider</span>
                <span className="font-bold text-emerald-600">Trello Cloud</span>
              </div>
            </div>

            <h4 className="text-[11px] font-extrabold text-slate-dark uppercase tracking-wider mb-2.5">
              Automated List Routing
            </h4>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-[#E8EFF6] font-bold text-slate-dark flex justify-between items-center">
                <span>📋 Backlog / Proposed</span>
                <span className="text-ocean">To Do</span>
              </div>
              <div className="p-2.5 rounded-xl bg-sky-50 font-bold text-ocean flex justify-between items-center border border-sky-200">
                <span>⚡ Development</span>
                <span>Doing</span>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-50 font-bold text-emerald-700 flex justify-between items-center border border-emerald-200">
                <span>🎉 Shipped</span>
                <span>Done</span>
              </div>
            </div>
          </NeumorphicCard>

          {/* Instructions Card */}
          <NeumorphicCard variant="convex" className="p-5">
            <h4 className="text-xs font-black text-slate-dark flex items-center gap-1.5 mb-2">
              <Info className="w-3.5 h-3.5 text-ocean" />
              Quick Trello Sync Notes
            </h4>
            <ul className="text-[11px] text-slate-muted space-y-1.5 list-disc pl-4">
              <li>Cards are created with title, description, and AI RICE score.</li>
              <li>Status transitions in the product roadmap automatically sync to Trello lists.</li>
              <li>You can click <strong>Sync Cards Now</strong> at any time to push roadmap items.</li>
            </ul>
          </NeumorphicCard>
        </div>
      </div>
      )}

      {/* Synced Cards / Issues Result Display */}
      {syncResult?.synced_items && (
        <NeumorphicCard variant="convex" className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-extrabold text-slate-dark flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Synchronized {syncResult.provider || "Trello"} Items ({syncResult.items_synced})
            </h3>
            <span className="text-xs font-bold text-ocean">
              {syncResult.provider === "JIRA" ? `Project: [${jiraForm.target_project_key}]` : `Target Board: [${trelloForm.target_board_id}]`}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {syncResult.synced_items.map((item: any, idx: number) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-white shadow-sm border border-slate-200 flex items-center justify-between hover:border-ocean/40 transition-colors"
              >
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono font-bold text-ocean block">
                    {item.trello_card_id || item.jira_issue_key}
                  </span>
                  <span className="text-xs font-bold text-slate-dark line-clamp-1">
                    {item.title}
                  </span>
                </div>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                  (item.list || item.status) === "Done"
                    ? "bg-emerald-100 text-emerald-800"
                    : (item.list || item.status) === "Doing" || (item.list || item.status) === "In Progress"
                    ? "bg-sky-100 text-sky-800"
                    : "bg-slate-100 text-slate-700"
                }`}>
                  {item.list || item.status}
                </span>
              </div>
            ))}
          </div>
        </NeumorphicCard>
      )}
    </div>
  );
}
