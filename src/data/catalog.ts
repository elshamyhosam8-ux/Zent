export interface Service {
  name: string;
  category: string;
  description: string;
  icon: string;
}

export interface Library {
  name: string;
  category: string;
  version: string;
  description: string;
  snippet: string;
}

export const services: Service[] = [
  { name: "AI customer agents", category: "Artificial intelligence", description: "Helpful, multilingual assistants trained around your products and workflows.", icon: "✳" },
  { name: "Custom Android apps", category: "Mobile", description: "Beautiful Kotlin experiences built for the way your customers work.", icon: "◈" },
  { name: "iOS applications", category: "Mobile", description: "Native-feeling iPhone and iPad products designed to scale.", icon: "⌘" },
  { name: "Restaurant POS & ordering", category: "Commerce", description: "Unified menus, orders, tables and reporting for busy hospitality teams.", icon: "▤" },
  { name: "Hotel booking engines", category: "Commerce", description: "Direct booking journeys, availability and guest communications.", icon: "⌂" },
  { name: "Smart Telegram bots", category: "Automation", description: "Secure bots for support, bookings, notifications and internal operations.", icon: "➤" },
  { name: "E-commerce platforms", category: "Commerce", description: "Fast storefronts, product discovery and conversion-first checkout.", icon: "◫" },
  { name: "Business websites", category: "Web", description: "Distinctive, accessible websites that turn attention into action.", icon: "◎" },
  { name: "Custom web applications", category: "Web", description: "Reliable dashboards and tools tailored to your business model.", icon: "▦" },
  { name: "AI knowledge search", category: "Artificial intelligence", description: "Grounded answers across your internal documents and data.", icon: "⌕" },
  { name: "Workflow automation", category: "Automation", description: "Connect repetitive work and give teams their time back.", icon: "⤳" },
  { name: "Cloud architecture", category: "Cloud", description: "Resilient infrastructure with clear paths to scale.", icon: "☁" },
  { name: "Custom API integrations", category: "Cloud", description: "Thoughtful connections between the tools your business depends on.", icon: "⟷" },
  { name: "Cybersecurity reviews", category: "Security", description: "Practical risk reviews and prioritized remediation guidance.", icon: "⬡" },
  { name: "Performance optimization", category: "Engineering", description: "Find bottlenecks and improve loading, throughput and stability.", icon: "↗" },
  { name: "Factory operations software", category: "Industry", description: "Digitize production visibility, maintenance and team handoffs.", icon: "▥" },
  { name: "Analytics & data products", category: "Data", description: "Decision-ready dashboards built around the numbers that matter.", icon: "◒" },
  { name: "Brand & product design", category: "Design", description: "A coherent identity and product experience customers remember.", icon: "✣" },
  { name: "Cloud deployment & DevOps", category: "Cloud", description: "Automated delivery pipelines, observability and release confidence.", icon: "⤴" },
  { name: "Product strategy & MVPs", category: "Engineering", description: "Turn a promising idea into a focused product people can use.", icon: "✦" },
];

export const libraries: Library[] = [
  { name: "zent-compose-primitives", category: "Android / Kotlin UI", version: "1.2.0", description: "Accessible Compose buttons, fields and loading states.", snippet: "ZentButton(onClick = save) { Text(\"Save\") }" },
  { name: "zent-compose-layouts", category: "Android / Kotlin UI", version: "1.0.4", description: "Responsive app bars, cards and adaptive grids.", snippet: "ZentCard(modifier = Modifier.fillMaxWidth()) { content() }" },
  { name: "zent-compose-theme", category: "Android / Kotlin UI", version: "1.1.1", description: "Token-driven Compose colors, typography and shapes.", snippet: "ZentTheme(darkTheme = isSystemInDarkTheme()) { App() }" },
  { name: "zent-compose-network", category: "Android / Kotlin UI", version: "1.0.2", description: "Typed result states and retry helpers for app screens.", snippet: "val result = rememberZentRequest { repository.load() }" },
  { name: "zent-web-elements", category: "Web Components", version: "2.0.0", description: "Framework-agnostic accessible web component primitives.", snippet: "<zent-button variant=\"primary\">Continue</zent-button>" },
  { name: "zent-web-forms", category: "Web Components", version: "1.3.2", description: "Small form helpers for validation and accessible errors.", snippet: "const form = createZentForm({ email: isEmail });" },
  { name: "zent-web-motion", category: "Web Components", version: "1.0.8", description: "Respectful motion presets with reduced-motion support.", snippet: "zentMotion.fadeIn(element, { duration: 180 });" },
  { name: "zent-web-theme", category: "Web Components", version: "1.1.0", description: "Theme tokens and color-scheme synchronization.", snippet: "setZentTheme(document.documentElement, \"dark\");" },
  { name: "zent-ai-prompt-kit", category: "AI Helpers", version: "1.4.0", description: "Typed prompt templates with input length controls.", snippet: "const prompt = makePrompt(\"support\", { question });" },
  { name: "zent-ai-retrieval", category: "AI Helpers", version: "1.0.1", description: "Provider-neutral retrieval interfaces for grounded answers.", snippet: "const docs = await retriever.search(query, { limit: 5 });" },
  { name: "zent-ai-safety", category: "AI Helpers", version: "1.2.0", description: "Output checks and safe response handling utilities.", snippet: "const checked = validateAssistantOutput(output);" },
  { name: "zent-ai-stream", category: "AI Helpers", version: "1.0.3", description: "Readable stream helpers for token-by-token interfaces.", snippet: "for await (const part of streamText(response)) render(part);" },
  { name: "zent-api-client", category: "Cloud / API Utils", version: "2.1.0", description: "Fetch wrapper with typed responses and abort support.", snippet: "const projects = await zent.get<Project[]>('/projects');" },
  { name: "zent-api-pagination", category: "Cloud / API Utils", version: "1.0.5", description: "Cursor-based pagination helpers for REST resources.", snippet: "const page = await listPage({ cursor, limit: 24 });" },
  { name: "zent-api-retry", category: "Cloud / API Utils", version: "1.1.2", description: "Bounded exponential backoff for transient requests.", snippet: "await withRetry(() => fetch(url), { attempts: 3 });" },
  { name: "zent-cloud-config", category: "Cloud / API Utils", version: "1.0.0", description: "Runtime-validated public environment configuration.", snippet: "const config = parsePublicConfig(import.meta.env);" },
  { name: "zent-security-headers", category: "Security Helpers", version: "1.2.1", description: "Opinionated secure response header configuration.", snippet: "export const headers = createSecurityHeaders();" },
  { name: "zent-security-input", category: "Security Helpers", version: "1.1.0", description: "Bounded input cleaning and URL protocol validation.", snippet: "const safeLink = allowHttpUrl(formValue);" },
  { name: "zent-security-csrf", category: "Security Helpers", version: "1.0.3", description: "CSRF token helpers for server-backed form workflows.", snippet: "const token = await csrf.issue(session);" },
  { name: "zent-security-audit", category: "Security Helpers", version: "1.0.0", description: "Structured security event metadata and redaction helpers.", snippet: "audit.record({ action: \"key.revoked\", actorId });" },
  { name: "zent-telegram-starter", category: "Telegram Bot Kits", version: "1.5.0", description: "Typed command routing and graceful bot startup.", snippet: "bot.command(\"start\", (ctx) => ctx.reply(\"Welcome!\"));" },
  { name: "zent-telegram-menus", category: "Telegram Bot Kits", version: "1.1.1", description: "Reusable inline menus with callback validation.", snippet: "await sendMenu(chatId, [{ label: \"Help\", action: \"help\" }]);" },
  { name: "zent-telegram-webhooks", category: "Telegram Bot Kits", version: "1.0.6", description: "Webhook verification and update parsing patterns.", snippet: "const update = parseTelegramUpdate(request.body);" },
  { name: "zent-telegram-notify", category: "Telegram Bot Kits", version: "1.0.2", description: "Safe, rate-aware outbound notification queue.", snippet: "await notifications.enqueue({ chatId, text });" },
  { name: "zent-commerce-cart", category: "E-commerce / Restaurant", version: "1.3.0", description: "Currency-aware cart state and quantity validation.", snippet: "cart.add({ sku: product.sku, quantity: 1 });" },
  { name: "zent-commerce-catalog", category: "E-commerce / Restaurant", version: "1.0.4", description: "Typed product categories, filters and availability.", snippet: "const items = filterCatalog(products, { category });" },
  { name: "zent-commerce-orders", category: "E-commerce / Restaurant", version: "1.2.2", description: "Order status transitions and receipt data structures.", snippet: "const next = transitionOrder(order, \"confirmed\");" },
  { name: "zent-restaurant-menu", category: "E-commerce / Restaurant", version: "1.1.0", description: "Menu sections, dietary tags and item options.", snippet: "const menu = buildMenu({ sections, locale: \"en\" });" },
  { name: "zent-restaurant-tables", category: "E-commerce / Restaurant", version: "1.0.1", description: "Table availability and reservation slot utilities.", snippet: "const slots = availableSlots(tables, openingHours, date);" },
  { name: "zent-restaurant-kitchen", category: "E-commerce / Restaurant", version: "1.0.0", description: "Kitchen ticket status and preparation-time helpers.", snippet: "const ticket = createKitchenTicket(order, station);" },
  { name: "zent-date-utils", category: "Cloud / API Utils", version: "1.0.7", description: "Timezone-explicit date formatting and range utilities.", snippet: "formatBusinessDate(date, { timeZone: \"Asia/Riyadh\" });" },
  { name: "zent-accessibility", category: "Web Components", version: "1.2.0", description: "Keyboard navigation and focus management utilities.", snippet: "const trap = containFocus(dialogElement);" },
];

export const libraryCategories = [...new Set(libraries.map((item) => item.category))];
