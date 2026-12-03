export const CONNECTOR_CATEGORIES = [
  {
    id: 'ai_agents',
    title: 'AI & Agents',
    description: 'Connect LLM providers and autonomous agents to enrich leads, draft replies, and score deals.',
    items: [
      { id: 'anthropic', name: 'Anthropic Claude', badge: 'LLM', desc: 'Smart deal summaries, email drafting & agent workflows.' },
      { id: 'google_ai', name: 'Google Gemini', badge: 'LLM', desc: 'Multimodal lead enrichment and workspace intelligence.' },
      { id: 'openai', name: 'OpenAI', badge: 'LLM', desc: 'GPT models for support ticket triage and call insights.' },
      { id: 'groq', name: 'Groq', badge: 'Fast Inference', desc: 'Ultra-low-latency lead qualification and routing.' },
      { id: 'perplexity', name: 'Perplexity', badge: 'Research', desc: 'Auto-research company websites and news before sales calls.' },
      { id: 'ollama', name: 'Ollama (Local AI)', badge: 'Self-Hosted', desc: 'Run private local models with zero external data sharing.' },
    ],
  },
  {
    id: 'spreadsheets_bi',
    title: 'Spreadsheets & BI',
    description: 'Sync CRM contacts, pipeline metrics, and reports directly with your favorite data tools.',
    items: [
      { id: 'google_sheets', name: 'Google Sheets', badge: 'Live Sync', desc: 'Two-way sync between leads, deals, and Google Sheets.' },
      { id: 'ms_excel', name: 'Microsoft Excel', badge: 'Office 365', desc: 'Export and auto-refresh Excel workbooks via OneDrive.' },
      { id: 'power_bi', name: 'Microsoft Power BI', badge: 'Analytics', desc: 'Stream live pipeline & revenue datasets to Power BI dashboards.' },
      { id: 'libreoffice_cloud', name: 'LibreOffice Cloud', badge: 'Open Source', desc: 'Sync open-format spreadsheets (.ods) with your cloud office.' },
    ],
  },
  {
    id: 'custom',
    title: 'Custom',
    description: 'Link your own external web, mobile, e-commerce, or SaaS applications using secure API keys and webhooks.',
    items: [
      {
        id: 'connect_application',
        name: 'Connect with Application',
        badge: 'OTP Protected',
        desc: 'Authenticate with Email OTP to access the App Integration Dashboard and connect your custom platform.',
        isCustomApp: true,
      },
    ],
  },
];

export const APP_PLATFORMS = [
  { value: 'ecommerce', label: 'E-Commerce (Shopify, WooCommerce, Custom Store)' },
  { value: 'saas_app', label: 'SaaS Application' },
  { value: 'mobile_app', label: 'Mobile App (iOS / Android / Flutter)' },
  { value: 'website', label: 'Marketing Website / Landing Page' },
  { value: 'erp_internal', label: 'ERP / Internal Tool' },
];