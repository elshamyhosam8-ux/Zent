import { useEffect, useMemo, useState, type FormEvent } from "react";
import { libraries, libraryCategories, services } from "./data/catalog";
import {
  addMessage,
  createApiKey,
  generateCode,
  launchProject,
  parseState,
  redeemCode,
  revokeCode,
  updateProject,
  updateSettings,
  type ProjectInput,
} from "./domain/store";
import type { ApiKey, CompanySettings, Language, PlatformState, Theme } from "./domain/model";
import { api } from "./services/api";

const BASE_PATH = import.meta.env.BASE_URL;
const sectionHref = (section: string) => `${BASE_PATH}#${section}`;

type AdminTab = "overview" | "codes" | "projects" | "integrations" | "settings";

const emptyProject: ProjectInput = {
  clientName: "",
  companyName: "",
  serviceType: "Website",
  description: "",
  url: "",
};

function Logo({ name, logoUrl = "" }: { name: string; logoUrl?: string }) {
  return (
    <a className="brand" href={BASE_PATH} aria-label={`${name} home`}>
      {logoUrl ? <img className="brand-mark" src={logoUrl} alt="" /> : <svg className="brand-mark" viewBox="0 0 42 42" role="img" aria-label="Zent">
        <defs><linearGradient id="mark" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#9b87ff" /><stop offset="1" stopColor="#51e1c2" /></linearGradient></defs>
        <path d="M7 10h28L12 32h23" fill="none" stroke="url(#mark)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5" />
        <circle cx="33" cy="9" r="3" fill="#51e1c2" />
      </svg>}
      <span>{name}<i>.</i></span>
    </a>
  );
}

function App() {
  const [state, setState] = useState<PlatformState | null>(null);
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem("zent-theme") as Theme) || "dark");
  const [language, setLanguage] = useState<Language>(() => (localStorage.getItem("zent-language") as Language) || "en");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [path, setPath] = useState(window.location.pathname);
  const [codeEntry, setCodeEntry] = useState("");
  const [redeemedCodeId, setRedeemedCodeId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState<ProjectInput>(emptyProject);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [serviceFilter, setServiceFilter] = useState("All");
  const [libraryFilter, setLibraryFilter] = useState("All");
  const [adminTab, setAdminTab] = useState<AdminTab>("overview");
  const [keyLabel, setKeyLabel] = useState("Website catalog");
  const [keyScope, setKeyScope] = useState<ApiKey["scope"]>("catalog:read");
  const [chatText, setChatText] = useState("");
  const [clientName, setClientName] = useState("");
  const [importText, setImportText] = useState("");
  const [settingsDraft, setSettingsDraft] = useState<CompanySettings | null>(null);

  useEffect(() => {
    api.load().then((loaded) => {
      setState(loaded);
      setSettingsDraft(loaded.settings);
    }).catch((error: unknown) => setNotice(error instanceof Error ? error.message : "Could not load saved data."));
    const handlePop = () => setPath(window.location.pathname);
    window.addEventListener("popstate", handlePop);
    return () => window.removeEventListener("popstate", handlePop);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    localStorage.setItem("zent-theme", theme);
    localStorage.setItem("zent-language", language);
  }, [theme, language]);

  useEffect(() => {
    if (state) void api.save(state).catch((error: unknown) => setNotice(error instanceof Error ? error.message : "Could not save your changes."));
  }, [state]);

  const t = language === "ar"
    ? { menu: "القائمة", services: "الخدمات", libraries: "مكتبة المطورين", showcase: "المشاريع", contact: "تواصل معنا", start: "ابدأ مشروعك", code: "وضع الكود المشفر", enter: "أدخل رمز الوصول", activate: "تفعيل", launch: "إطلاق", projects: "شركاء ومشاريع الشركة", admin: "لوحة الإدارة" }
    : { menu: "Menu", services: "Services", libraries: "Developer hub", showcase: "Showcase", contact: "Contact", start: "Start a project", code: "Encrypted access", enter: "Enter your access code", activate: "Activate", launch: "Launch project", projects: "Partners & live projects", admin: "Admin portal" };

  const visibleServices = useMemo(() => services.filter((item) => {
    const matchesText = `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(search.toLowerCase());
    return matchesText && (serviceFilter === "All" || item.category === serviceFilter);
  }), [search, serviceFilter]);

  const visibleLibraries = useMemo(() => libraries.filter((item) => {
    const matchesText = `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(search.toLowerCase());
    return matchesText && (libraryFilter === "All" || item.category === libraryFilter);
  }), [search, libraryFilter]);

  function navigate(url: string) {
    window.history.pushState({}, "", url);
    setPath(window.location.pathname);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function mutate(operation: (current: PlatformState) => PlatformState) {
    setState((current) => current ? operation(current) : current);
  }

  function handleRedeem(event: FormEvent) {
    event.preventDefault();
    if (!state) return;
    try {
      const result = redeemCode(state, codeEntry);
      setState(result.state);
      setRedeemedCodeId(result.code.id);
      setCodeEntry("");
      setNotice("Code activated. Complete your project profile below.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to redeem this code.");
    }
  }

  function handleLaunch(event: FormEvent) {
    event.preventDefault();
    if (!state || !redeemedCodeId) return;
    try {
      const result = launchProject(state, redeemedCodeId, projectForm);
      setState(result.state);
      setRedeemedCodeId(null);
      setProjectForm(emptyProject);
      setNotice("Your project is live in the showcase.");
      document.getElementById("showcase")?.scrollIntoView({ behavior: "smooth" });
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to launch this project.");
    }
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Copied to clipboard.");
    } catch {
      setNotice("Clipboard access is unavailable in this browser.");
    }
  }

  function downloadJson(filename: string, value: unknown) {
    const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  if (!state) {
    return <main className="loading-screen"><Logo name="Zent" /><p>Preparing your workspace…</p></main>;
  }

  const isAdmin = path.replace(/\/$/, "").endsWith("/admin") || path === "/admin";
  const projects = state.projects.filter((project) => project.approved);
  const apiBase = "https://elshamyhosam8-ux.github.io/Zent/data";

  return (
    <div className={`app-shell ${isAdmin ? "admin-shell" : ""}`}>
      <header className="site-header">
        <Logo name={state.settings.companyName || "Zent"} logoUrl={state.settings.logoUrl} />
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href={sectionHref("services")}>{t.services}</a><a href={sectionHref("libraries")}>{t.libraries}</a><a href={sectionHref("showcase")}>{t.showcase}</a>
          <a href={sectionHref("contact")}>{t.contact}</a>
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Toggle theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "☼" : "☾"}</button>
          <button className="language-toggle" onClick={() => setLanguage(language === "en" ? "ar" : "en")}>{language === "en" ? "عربي" : "EN"}</button>
          {!isAdmin && <a className="button button-small button-outline header-cta" href="#access">{t.start}<span>↗</span></a>}
          <button className="menu-button" aria-label={t.menu} aria-expanded={drawerOpen} onClick={() => setDrawerOpen(!drawerOpen)}><span /><span /><span /></button>
        </div>
      </header>

      {drawerOpen && <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)}>
        <aside className="nav-drawer" onClick={(event) => event.stopPropagation()}>
          <div className="drawer-head"><Logo name={state.settings.companyName || "Zent"} logoUrl={state.settings.logoUrl} /><button className="icon-button" onClick={() => setDrawerOpen(false)} aria-label="Close menu">×</button></div>
          <p className="eyebrow">EXPLORE ZENT</p>
          <a href={sectionHref("services")} onClick={() => setDrawerOpen(false)}>{t.services}<span>↗</span></a>
          <a href={sectionHref("libraries")} onClick={() => setDrawerOpen(false)}>{t.libraries}<span>↗</span></a>
          <a href={sectionHref("showcase")} onClick={() => setDrawerOpen(false)}>{t.showcase}<span>↗</span></a>
          <a href={sectionHref("contact")} onClick={() => setDrawerOpen(false)}>{t.contact}<span>↗</span></a>
          <button onClick={() => navigate(`${BASE_PATH}admin`)}>{t.admin}<span>↗</span></button>
          <p className="eyebrow drawer-tools">PLATFORM</p>
          <a href={sectionHref("libraries")} onClick={() => setDrawerOpen(false)}>API docs<span>↗</span></a>
          <a href={sectionHref("security")} onClick={() => setDrawerOpen(false)}>Security center<span>↗</span></a>
          <a href={sectionHref("libraries")} onClick={() => setDrawerOpen(false)}>Libraries hub<span>↗</span></a>
          <div className="drawer-switches">
            <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>◐ &nbsp;{theme === "dark" ? "Dark theme" : "Light theme"}</button>
            <button onClick={() => setLanguage(language === "en" ? "ar" : "en")}>文 &nbsp;{language === "en" ? "English · LTR" : "العربية · RTL"}</button>
          </div>
        </aside>
      </div>}

      {isAdmin ? (
        <main className="admin-page page-wrap">
          <div className="admin-heading"><div><p className="eyebrow">ZENT CONTROL ROOM</p><h1>{t.admin}<span className="accent">.</span></h1><p className="muted">Manage your local demo workspace. Static hosting does not provide admin authentication.</p></div><button className="button button-outline" onClick={() => navigate(BASE_PATH)}>← Back to site</button></div>
          <div className="admin-layout">
            <aside className="admin-nav">
              {([["overview", "◫", "Overview"], ["codes", "⌁", "Access codes"], ["projects", "▦", "Projects"], ["integrations", "⟷", "API & App IDs"], ["settings", "⚙", "Settings & chat"]] as const).map(([id, icon, label]) =>
                <button key={id} className={adminTab === id ? "active" : ""} onClick={() => setAdminTab(id)}><span>{icon}</span>{label}</button>)}
            </aside>
            <section className="admin-content">
              {adminTab === "overview" && <div>
                <div className="section-heading compact"><div><p className="eyebrow">LIVE SNAPSHOT</p><h2>Workspace overview</h2></div><span className="live-dot">LOCAL DEMO</span></div>
                <div className="stats-grid">
                  <article className="stat-card"><span>Access codes</span><strong>{state.codes.length}</strong><small>{state.codes.filter((code) => code.status === "Unused").length} unused</small></article>
                  <article className="stat-card"><span>Published projects</span><strong>{projects.length}</strong><small>Across {new Set(projects.map((project) => project.clientName)).size} clients</small></article>
                  <article className="stat-card"><span>Active API IDs</span><strong>{state.apiKeys.filter((key) => !key.revoked).length}</strong><small>Scoped demo tokens</small></article>
                  <article className="stat-card"><span>Messages</span><strong>{state.messages.length}</strong><small>Stored in this browser</small></article>
                </div>
                <div className="notice-card"><span className="notice-icon">i</span><div><strong>Static demo boundaries</strong><p>All workspace data is stored in this browser only. Generated API keys are demo credentials—not usable server secrets. Connect a backend before using codes, admin tools, or messaging with real clients.</p></div></div>
                <div className="admin-quick-actions"><button className="button button-primary" onClick={() => { setAdminTab("codes"); const result = generateCode(state); setState(result.state); setNotice(`New code created: ${result.code.value}`); }}>＋ Generate a code</button><button className="button button-outline" onClick={() => setAdminTab("integrations")}>Create API ID ↗</button></div>
              </div>}

              {adminTab === "codes" && <div>
                <div className="section-heading compact"><div><p className="eyebrow">CLIENT ACCESS</p><h2>One-time codes</h2><p className="muted">Cryptographically random tokens; consumed when activated on this browser.</p></div><button className="button button-primary" onClick={() => { const result = generateCode(state); setState(result.state); void copy(result.code.value); }}>＋ Generate code</button></div>
                <div className="table-wrap"><table><thead><tr><th>Code</th><th>Status</th><th>Created</th><th>Action</th></tr></thead><tbody>
                  {state.codes.length === 0 ? <tr><td colSpan={4} className="empty-row">No access codes yet. Generate one to invite a client.</td></tr> : state.codes.map((code) => <tr key={code.id}><td><code>{code.value}</code></td><td><span className={`status-badge ${code.status.toLowerCase()}`}>{code.status}</span></td><td>{new Date(code.createdAt).toLocaleDateString()}</td><td><button className="text-button" onClick={() => void copy(code.value)}>Copy</button>{code.status === "Unused" && <button className="text-button danger-text" onClick={() => mutate((current) => revokeCode(current, code.id))}>Revoke</button>}</td></tr>)}
                </tbody></table></div>
                <button className="button button-outline export-button" onClick={() => downloadJson("zent-access-codes.json", state.codes)}>Export codes JSON ↓</button>
              </div>}

              {adminTab === "projects" && <div>
                <div className="section-heading compact"><div><p className="eyebrow">SHOWCASE CONTROL</p><h2>Client projects</h2></div><span className="muted">{state.projects.length} total</span></div>
                <div className="project-admin-list">{state.projects.length === 0 ? <div className="empty-card">Client project submissions will appear here.</div> : state.projects.map((project) =>
                  <article className="project-admin-card" key={project.id}><div className="project-admin-main"><span className="project-tag">{project.serviceType}</span><h3>{project.companyName}</h3><p>{project.clientName} · {project.description}</p></div><div className="project-admin-actions"><button className={`mini-button ${project.featured ? "selected" : ""}`} onClick={() => mutate((current) => updateProject(current, project.id, { featured: !project.featured }))}>{project.featured ? "★ Featured" : "☆ Feature"}</button><button className={`mini-button ${project.approved ? "selected" : ""}`} onClick={() => mutate((current) => updateProject(current, project.id, { approved: !project.approved }))}>{project.approved ? "● Live" : "○ Hidden"}</button><button className="mini-button" onClick={() => { const updated = window.prompt("Edit project description", project.description); if (updated !== null) mutate((current) => updateProject(current, project.id, { description: updated })); }}>Edit</button><button className="mini-button danger-text" onClick={() => mutate((current) => ({ ...current, projects: current.projects.filter((item) => item.id !== project.id) }))}>Delete</button></div></article>)}</div>
              </div>}

              {adminTab === "integrations" && <div>
                <div className="section-heading compact"><div><p className="eyebrow">DEVELOPER ACCESS</p><h2>API & App ID manager</h2><p className="muted">Rotatable scoped IDs for public catalog and showcase data.</p></div></div>
                <form className="key-create-form" onSubmit={(event) => { event.preventDefault(); const result = createApiKey(state, keyLabel, keyScope); setState(result.state); void copy(result.key.secret); setNotice("API ID created and copied. Save this demo key securely."); }}>
                  <label>Integration name<input value={keyLabel} onChange={(event) => setKeyLabel(event.target.value)} maxLength={80} required /></label>
                  <label>Scope<select value={keyScope} onChange={(event) => setKeyScope(event.target.value as ApiKey["scope"])}><option value="catalog:read">catalog:read</option><option value="showcase:read">showcase:read</option></select></label>
                  <button className="button button-primary">Generate API ID</button>
                </form>
                <div className="api-key-list">{state.apiKeys.map((key) => <div className="api-key-row" key={key.id}><div><strong>{key.label}</strong><code>{key.prefix}••••••••</code><span>{key.scope} · {key.revoked ? "Revoked" : "Active"}</span></div>{!key.revoked && <button className="text-button danger-text" onClick={() => mutate((current) => ({ ...current, apiKeys: current.apiKeys.map((item) => item.id === key.id ? { ...item, revoked: true } : item) }))}>Revoke</button>}</div>)}</div>
                <div className="snippet-grid">
                  <CodeSnippet title="JavaScript / Node.js" code={`const response = await fetch(\"${apiBase}/catalog.json\", {\n  headers: { Authorization: \"Bearer YOUR_PUBLIC_ID\" }\n});\nconst catalog = await response.json();`} onCopy={copy} />
                  <CodeSnippet title="Kotlin / Android Studio" code={`val request = Request.Builder()\n  .url(\"${apiBase}/showcase.json\")\n  .header(\"Authorization\", \"Bearer YOUR_PUBLIC_ID\")\n  .build()`} onCopy={copy} />
                  <CodeSnippet title="REST / JSON" code={`GET ${apiBase}/catalog.json\nAccept: application/json\nAuthorization: Bearer YOUR_PUBLIC_ID`} onCopy={copy} />
                </div>
                <p className="security-note">These static-hosted examples are illustrative. No API endpoint currently validates tokens; implement server-side authorization before integrating production data.</p>
              </div>}

              {adminTab === "settings" && <div>
                <div className="section-heading compact"><div><p className="eyebrow">BRAND CONFIGURATION</p><h2>Company settings</h2><p className="muted">Updates are saved locally and reflected on the public landing page.</p></div><button className="button button-primary" onClick={() => { if (settingsDraft) mutate((current) => updateSettings(current, settingsDraft)); setNotice("Company settings saved."); }}>Save changes</button></div>
                {settingsDraft && <div className="settings-grid">
                  <label>Company name<input value={settingsDraft.companyName} onChange={(e) => setSettingsDraft({ ...settingsDraft, companyName: e.target.value })} /></label>
                  <label>Hero title<input value={settingsDraft.heroTitle} onChange={(e) => setSettingsDraft({ ...settingsDraft, heroTitle: e.target.value })} /></label>
                  <label className="span-two">Hero subtitle<textarea value={settingsDraft.heroSubtitle} onChange={(e) => setSettingsDraft({ ...settingsDraft, heroSubtitle: e.target.value })} /></label>
                  <label className="span-two">Announcement<input value={settingsDraft.announcement} onChange={(e) => setSettingsDraft({ ...settingsDraft, announcement: e.target.value })} /></label>
                  <label>Phone<input placeholder="+1 555 000 0000" value={settingsDraft.phone} onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })} /></label>
                  <label>WhatsApp<input placeholder="https://wa.me/..." value={settingsDraft.whatsapp} onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsapp: e.target.value })} /></label>
                  <label>Telegram<input placeholder="https://t.me/..." value={settingsDraft.telegram} onChange={(e) => setSettingsDraft({ ...settingsDraft, telegram: e.target.value })} /></label>
                  <label>Facebook<input placeholder="https://facebook.com/..." value={settingsDraft.facebook} onChange={(e) => setSettingsDraft({ ...settingsDraft, facebook: e.target.value })} /></label>
                  <label>Instagram<input placeholder="https://instagram.com/..." value={settingsDraft.instagram} onChange={(e) => setSettingsDraft({ ...settingsDraft, instagram: e.target.value })} /></label>
                  <label>Logo URL<input placeholder="https://..." value={settingsDraft.logoUrl} onChange={(e) => setSettingsDraft({ ...settingsDraft, logoUrl: e.target.value })} /></label>
                </div>}
                <div className="chat-panel"><div className="chat-title"><div><p className="eyebrow">CLIENT INBOX</p><h3>Built-in chat</h3></div><span className="muted">{state.messages.length} messages</span></div>
                  <div className="chat-messages">{state.messages.length === 0 ? <p className="empty-row">Messages from the public contact form appear here.</p> : state.messages.map((message) => <div className={`chat-message ${message.sender}`} key={message.id}><strong>{message.name}</strong><p>{message.text}</p><small>{new Date(message.createdAt).toLocaleString()}</small></div>)}</div>
                  <form className="chat-compose" onSubmit={(event) => { event.preventDefault(); try { mutate((current) => addMessage(current, chatText, "admin", "Zent team")); setChatText(""); } catch (error) { setNotice(error instanceof Error ? error.message : "Unable to send."); } }}><input placeholder="Write a reply…" value={chatText} onChange={(event) => setChatText(event.target.value)} maxLength={1000} /><button className="button button-primary">Send reply</button></form>
                </div>
                <div className="backup-card"><div><h3>System backup</h3><p>Export or restore all local demo data as JSON.</p></div><button className="button button-outline" onClick={() => downloadJson("zent-backup.json", state)}>Export all data ↓</button>
                  <label className="import-label">Import backup JSON<textarea value={importText} onChange={(event) => setImportText(event.target.value)} placeholder="Paste a Zent backup JSON…" /></label><button className="button button-outline" onClick={() => { try { const imported = parseState(importText); setState(imported); setSettingsDraft(imported.settings); setNotice("Backup imported."); } catch (error) { setNotice(error instanceof Error ? error.message : "Invalid backup."); } }}>Validate & import</button>
                </div>
              </div>}
            </section>
          </div>
          <p className="admin-warning">Never store production credentials or client personal data in a static GitHub Pages application.</p>
        </main>
      ) : (
        <main>
          <section className="hero page-wrap">
            <div className="hero-copy"><div className="announcement"><span className="pulse" />{state.settings.announcement}<span className="announcement-arrow">↗</span></div>
              <p className="eyebrow hero-eyebrow">SOFTWARE · AI · DIGITAL PRODUCTS</p>
              <h1>{state.settings.heroTitle}<span className="hero-period">✳</span></h1>
              <p className="hero-subtitle">{state.settings.heroSubtitle}</p>
              <div className="hero-actions"><a className="button button-primary" href="#access">{t.start}<span>↗</span></a><a className="text-link" href="#services">Explore what we build <span>↓</span></a></div>
              <div className="hero-proof"><div className="avatar-stack"><span>H</span><span>AI</span><span>+</span></div><div><strong>Built around your next move</strong><small>From first idea to everyday impact</small></div></div>
            </div>
            <div className="hero-art" aria-label="Abstract technology illustration">
              <div className="art-glow" /><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" />
              <div className="core-card"><div className="core-top"><span className="core-logo">Z</span><span className="core-status"><i />SYSTEMS ONLINE</span></div><div className="core-visual"><span className="core-star">✳</span><span className="core-line line-one" /><span className="core-line line-two" /></div><div className="core-bottom"><span>BUILD. CONNECT. GROW.</span><span>01 — 04</span></div></div>
              <div className="float-chip chip-ai"><span>✳</span>AI systems <i>↗</i></div><div className="float-chip chip-cloud"><span>⌘</span>Cloud-native <i>↗</i></div><div className="float-chip chip-code"><span>01</span>Built for you <i>↗</i></div>
              <span className="spark spark-a">✦</span><span className="spark spark-b">✳</span><span className="spark spark-c">+</span>
            </div>
            <div className="hero-bottomline"><span>01 / DIGITAL PARTNER FOR WHAT'S NEXT</span><span>SCROLL TO EXPLORE ↓</span></div>
          </section>

          <section className="trust-strip page-wrap"><span>ONE PARTNER. MANY POSSIBILITIES.</span><div><b>Ideas</b><i>✳</i><b>Experiences</b><i>✳</i><b>Intelligence</b><i>✳</i><b>Impact</b></div></section>

          <section className="section page-wrap services-section" id="services">
            <div className="section-heading"><div><p className="eyebrow">01 — WHAT WE DO</p><h2>Big ideas. <span className="muted-heading">Beautifully built.</span></h2></div><p className="section-aside">The right technology should make your next move feel possible.</p></div>
            <div className="catalog-controls"><label className="search-box"><span>⌕</span><input aria-label="Search services and libraries" placeholder="Search capabilities..." value={search} onChange={(event) => setSearch(event.target.value)} /></label><select aria-label="Filter service category" value={serviceFilter} onChange={(event) => setServiceFilter(event.target.value)}><option>All</option>{[...new Set(services.map((item) => item.category))].map((category) => <option key={category}>{category}</option>)}</select></div>
            <div className="service-grid">{visibleServices.map((service, index) => <article className="service-card" key={service.name}><div className="service-card-top"><span className="service-icon">{service.icon}</span><span className="card-index">{String(index + 1).padStart(2, "0")}</span></div><p className="service-category">{service.category}</p><h3>{service.name}</h3><p>{service.description}</p><a href="#access" aria-label={`Learn about ${service.name}`}>↗</a></article>)}</div>
          </section>

          <section className="access-section" id="access"><div className="access-inner page-wrap">
            <div className="access-intro"><p className="eyebrow">A PRIVATE DOOR, OPEN FOR YOU</p><h2>{t.code}<span className="accent">.</span></h2><p>Have an invitation code? Activate your one-time access and introduce your project to the Zent community.</p><div className="access-steps"><span><i>01</i>Enter your code</span><span><i>02</i>Share your idea</span><span><i>03</i>Go live</span></div></div>
            <div className="access-card"><div className="access-card-head"><span className="lock-icon">⌑</span><div><strong>Client activation</strong><small>Secure one-time access</small></div><span className="secure-label">● ENCRYPTED</span></div>
              {!redeemedCodeId ? <form onSubmit={handleRedeem}><label htmlFor="access-code">{t.enter}</label><div className="code-entry"><input id="access-code" autoComplete="off" placeholder="ZENT-••••-••••" value={codeEntry} onChange={(event) => setCodeEntry(event.target.value)} required /><button className="activate-button" aria-label={t.activate}>▶</button></div><p className="access-footnote"><span>◇</span> Your code can only be used once.</p></form> : <form className="onboarding-form" onSubmit={handleLaunch}>
                <div className="activated-line"><span>✓</span> Code activated — project profile</div>
                <label>Client name<input required maxLength={100} value={projectForm.clientName} onChange={(event) => setProjectForm({ ...projectForm, clientName: event.target.value })} /></label>
                <label>Company / project name<input required maxLength={120} value={projectForm.companyName} onChange={(event) => setProjectForm({ ...projectForm, companyName: event.target.value })} /></label>
                <label>Service type<select value={projectForm.serviceType} onChange={(event) => setProjectForm({ ...projectForm, serviceType: event.target.value as ProjectInput["serviceType"] })}>{["Website", "App", "Telegram Bot", "AI", "Other"].map((item) => <option key={item}>{item}</option>)}</select></label>
                <label>Short description<textarea required maxLength={500} value={projectForm.description} onChange={(event) => setProjectForm({ ...projectForm, description: event.target.value })} /></label>
                <label>Project URL / preview <span className="optional">(optional · http/https)</span><input type="url" placeholder="https://example.com" value={projectForm.url} onChange={(event) => setProjectForm({ ...projectForm, url: event.target.value })} /></label>
                <button className="button button-primary launch-button">{t.launch}<span>↗</span></button>
              </form>}
              {notice && <p className="inline-notice" role="status">{notice}</p>}
              <p className="local-notice">Static demo: access is saved in this browser, not securely shared across devices.</p>
            </div>
          </div></section>

          <section className="section showcase-section page-wrap" id="showcase">
            <div className="section-heading"><div><p className="eyebrow">02 — MADE TO MOVE BUSINESS FORWARD</p><h2>{t.projects}<span className="accent">.</span></h2></div><p className="section-aside">Real ambitions, shaped into things people can use.</p></div>
            {projects.length === 0 ? <div className="showcase-empty"><span className="empty-orbit">✳</span><div><h3>Great work starts with a first hello.</h3><p>Projects shared by Zent clients will appear here.</p></div></div> : <div className="showcase-grid">{projects.map((project) => <article className={`showcase-card ${project.featured ? "featured" : ""}`} key={project.id}><div className="showcase-art"><span>{project.serviceType === "AI" ? "✳" : project.serviceType === "App" ? "◈" : "◎"}</span><small>{project.featured ? "FEATURED PROJECT" : "ZENT COMMUNITY"}</small></div><div className="showcase-details"><div className="project-meta"><span>{project.serviceType}</span><span>{new Date(project.createdAt).getFullYear()}</span></div><h3>{project.companyName}</h3><p>{project.description}</p><div className="project-footer"><span>By {project.clientName}</span>{project.url && <a href={project.url} target="_blank" rel="noreferrer">View project ↗</a>}</div></div></article>)}</div>}
          </section>

          <section className="library-section" id="libraries"><div className="page-wrap section">
            <div className="section-heading"><div><p className="eyebrow">03 — BUILT FOR BUILDERS</p><h2>A library for <span className="muted-heading">what's next.</span></h2></div><p className="section-aside">Starter kits and modular building blocks, ready for your stack.</p></div>
            <div className="catalog-controls"><label className="search-box"><span>⌕</span><input placeholder="Search 32 starter libraries..." value={search} onChange={(event) => setSearch(event.target.value)} /></label><select value={libraryFilter} onChange={(event) => setLibraryFilter(event.target.value)} aria-label="Filter library category"><option>All</option>{libraryCategories.map((category) => <option key={category}>{category}</option>)}</select><span className="result-count">{visibleLibraries.length} packages</span></div>
            <div className="library-grid">{visibleLibraries.map((library) => <article className="library-card" key={library.name}><div className="library-card-head"><span className="package-icon">▧</span><span className="version-pill">v{library.version}</span></div><p className="service-category">{library.category}</p><h3>{library.name}</h3><p>{library.description}</p><div className="snippet"><code>{library.snippet}</code><button aria-label={`Copy ${library.name} snippet`} onClick={() => void copy(library.snippet)}>⧉</button></div></article>)}</div>
          </div></section>

          <section className="security-section page-wrap" id="security"><div className="security-copy"><p className="eyebrow">04 — TRUST BY DESIGN</p><h2>Security isn't a feature.<br /><span className="muted-heading">It's the foundation.</span></h2><p>We build with data minimization, careful validation and secure-by-default patterns. Production access controls belong on a trusted backend—not inside a public web page.</p><a className="text-link" href={sectionHref("contact")}>Talk to our team <span>↗</span></a></div><div className="security-points"><div><span>01</span><strong>Privacy-minded</strong><p>Collect only what's needed to deliver value.</p></div><div><span>02</span><strong>Built for resilience</strong><p>Clear architecture, thoughtful testing and reliable delivery.</p></div><div><span>03</span><strong>Backend-ready</strong><p>Designed to connect with Firebase, Supabase or your own API.</p></div></div></section>

          <section className="contact-section page-wrap" id="contact"><div><p className="eyebrow">05 — LET'S MAKE IT REAL</p><h2>What's your next<br />big thing?</h2><p>Tell us what you want to build. We'll help you find the right first step.</p><form className="contact-form" onSubmit={(event) => { event.preventDefault(); try { const data = new FormData(event.currentTarget); mutate((current) => addMessage(current, String(data.get("message") || ""), "client", String(data.get("name") || "Client"))); event.currentTarget.reset(); setNotice("Thanks — your message is saved in this browser demo."); } catch (error) { setNotice(error instanceof Error ? error.message : "Unable to send message."); } }}><input name="name" placeholder="Your name" maxLength={80} value={clientName} onChange={(event) => setClientName(event.target.value)} required /><div className="contact-message-row"><input name="message" placeholder="A little about what you need..." maxLength={1000} required /><button aria-label="Send message">↗</button></div></form>{notice && <p className="inline-notice" role="status">{notice}</p>}</div>
            <div className="contact-cards"><a href={state.settings.phone ? `tel:${state.settings.phone}` : "mailto:hello@zent.dev"}><span>↗</span><small>PHONE</small><strong>{state.settings.phone || "Add your number"}</strong></a><a href={state.settings.whatsapp || "#contact"}><span>↗</span><small>WHATSAPP</small><strong>{state.settings.whatsapp ? "Chat with us" : "Add WhatsApp"}</strong></a><a href={state.settings.telegram || "#contact"}><span>↗</span><small>TELEGRAM</small><strong>{state.settings.telegram ? "Message us" : "Add Telegram"}</strong></a><a href="https://github.com/elshamyhosam8-ux" target="_blank" rel="noreferrer"><span>↗</span><small>GITHUB</small><strong>elshamyhosam8-ux</strong></a><a href={state.settings.facebook || "#contact"}><span>↗</span><small>FACEBOOK</small><strong>{state.settings.facebook ? "Follow Zent" : "Add Facebook"}</strong></a><a href={state.settings.instagram || "#contact"}><span>↗</span><small>INSTAGRAM</small><strong>{state.settings.instagram ? "Follow Zent" : "Add Instagram"}</strong></a></div>
          </section>
        </main>
      )}

      <footer className="site-footer page-wrap"><div className="footer-main"><div><Logo name={state.settings.companyName || "Zent"} logoUrl={state.settings.logoUrl} /><p>Technology with purpose.<br />Built for what's next.</p></div><div className="footer-links"><a href={sectionHref("services")}>Services</a><a href={sectionHref("libraries")}>Developer hub</a><a href={sectionHref("security")}>Security center</a><button onClick={() => navigate(`${BASE_PATH}admin`)}>Admin portal</button></div><a className="back-top" href={BASE_PATH}>BACK TO TOP ↑</a></div><div className="footer-bottom"><span>© {new Date().getFullYear()} {state.settings.companyName}. Made for momentum.</span><span className="credit">Designed & built by <strong>Hossam Elshamy (حسام الشامي)</strong> — <a href="https://github.com/elshamyhosam8-ux" target="_blank" rel="noreferrer">github.com/elshamyhosam8-ux</a></span></div></footer>
      {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notification">×</button></div>}
    </div>
  );
}

function CodeSnippet({ title, code, onCopy }: { title: string; code: string; onCopy: (text: string) => Promise<void> }) {
  return <article className="snippet-card"><div><strong>{title}</strong><button className="text-button" onClick={() => void onCopy(code)}>Copy</button></div><pre><code>{code}</code></pre></article>;
}

export default App;
