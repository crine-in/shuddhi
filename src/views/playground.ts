export function getPlaygroundHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Shuddhi Content Moderation Console</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-primary: #f9fafb;
      --bg-card: #ffffff;
      --bg-input: #ffffff;
      --border-color: #e5e7eb;
      --border-focus: #2563eb;
      --text-main: #111827;
      --text-muted: #4b5563;
      --color-primary: #0f172a;
      --color-success: #15803d;
      --color-success-bg: #f0fdf4;
      --color-success-border: #bbf7d0;
      --color-warning: #a16207;
      --color-warning-bg: #fffbeb;
      --color-warning-border: #fde68a;
      --color-danger: #b91c1c;
      --color-danger-bg: #fef2f2;
      --color-danger-border: #fecaca;
      --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      --font-mono: 'JetBrains Mono', monospace;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      background-color: var(--bg-primary);
      color: var(--text-main);
      font-family: var(--font-sans);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      font-size: 14px;
    }

    /* Flat Corporate Header */
    header {
      background-color: #ffffff;
      border-bottom: 1px solid var(--border-color);
      position: sticky;
      top: 0;
      z-index: 100;
      padding: 0.75rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .brand-section {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .brand-logo {
      width: 1.75rem;
      height: 1.75rem;
      background-color: var(--color-primary);
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 1rem;
      color: white;
    }

    .brand-title {
      font-size: 1rem;
      font-weight: 600;
      letter-spacing: -0.01em;
      color: var(--text-main);
    }

    .brand-version {
      font-size: 11px;
      font-family: var(--font-mono);
      background-color: #f3f4f6;
      color: var(--text-muted);
      padding: 0.125rem 0.375rem;
      border-radius: 4px;
      border: 1px solid var(--border-color);
    }

    .header-nav {
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }

    .nav-link {
      color: var(--text-muted);
      text-decoration: none;
      font-size: 13px;
      font-weight: 500;
      transition: color 0.15s;
    }

    .nav-link:hover {
      color: var(--text-main);
    }

    .status-badge {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      font-size: 11px;
      background-color: var(--color-success-bg);
      border: 1px solid var(--color-success-border);
      color: var(--color-success);
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-weight: 600;
    }

    .status-dot {
      width: 6px;
      height: 6px;
      background-color: var(--color-success);
      border-radius: 50%;
    }

    /* Layout Grid */
    main {
      flex: 1;
      max-width: 1300px;
      width: 100%;
      margin: 2rem auto;
      padding: 0 1.5rem;
      display: grid;
      grid-template-columns: 1fr 1.2fr;
      gap: 1.5rem;
    }

    @media (max-width: 1024px) {
      main {
        grid-template-columns: 1fr;
      }
    }

    /* Flat Card Panels */
    .panel {
      background-color: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 6px;
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .panel-header {
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 0.75rem;
    }

    .panel-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 0.5rem;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    /* Clean inputs & labels */
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
    }

    label {
      font-size: 11px;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    textarea {
      width: 100%;
      min-height: 110px;
      background-color: var(--bg-input);
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      padding: 0.75rem;
      color: var(--text-main);
      font-family: var(--font-sans);
      font-size: 13px;
      resize: vertical;
      outline: none;
    }

    textarea:focus {
      border-color: var(--border-focus);
    }

    .input-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    input[type="text"], select {
      width: 100%;
      background-color: var(--bg-input);
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      padding: 0.5rem 0.75rem;
      color: var(--text-main);
      font-family: var(--font-sans);
      font-size: 13px;
      outline: none;
    }

    input[type="text"]:focus, select:focus {
      border-color: var(--border-focus);
    }

    /* Checkbox list */
    .checkbox-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
      background-color: #f9fafb;
      border: 1px solid var(--border-color);
      padding: 0.75rem;
      border-radius: 4px;
    }

    .checkbox-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 12px;
      cursor: pointer;
      user-select: none;
      color: #374151;
    }

    .checkbox-item input {
      accent-color: var(--color-primary);
      width: 13px;
      height: 13px;
      cursor: pointer;
    }

    /* Flat Buttons */
    .btn {
      width: 100%;
      background-color: var(--color-primary);
      color: white;
      border: 1px solid var(--color-primary);
      padding: 0.625rem 1.25rem;
      border-radius: 4px;
      font-weight: 500;
      font-size: 13px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      transition: background-color 0.15s;
    }

    .btn:hover {
      background-color: #1e293b;
      border-color: #1e293b;
    }

    .btn:disabled {
      background-color: #e5e7eb;
      border-color: #e5e7eb;
      color: #9ca3af;
      cursor: not-allowed;
    }

    /* Results Dashboard Visuals */
    .result-placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      flex: 1;
      min-height: 350px;
      color: var(--text-muted);
      text-align: center;
      gap: 1rem;
      border: 1px dashed #cbd5e1;
      border-radius: 4px;
      padding: 2rem;
    }

    .result-placeholder svg {
      width: 2rem;
      height: 2rem;
      color: #9ca3af;
      stroke-width: 1.5;
    }

    .result-container {
      display: none;
      flex-direction: column;
      gap: 1.25rem;
    }

    /* Large Status Card (Flat Alert Style) */
    .status-card {
      padding: 1rem 1.25rem;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border: 1px solid transparent;
    }

    .status-card.allow {
      background-color: var(--color-success-bg);
      border-color: var(--color-success-border);
    }

    .status-card.flag {
      background-color: var(--color-warning-bg);
      border-color: var(--color-warning-border);
    }

    .status-card.block {
      background-color: var(--color-danger-bg);
      border-color: var(--color-danger-border);
    }

    .status-card-label {
      font-size: 10px;
      text-transform: uppercase;
      font-weight: 700;
      letter-spacing: 0.05em;
      color: var(--text-muted);
    }

    .status-card-val {
      font-size: 1.5rem;
      font-weight: 700;
      letter-spacing: -0.01em;
    }

    .status-card-val.allow { color: var(--color-success); }
    .status-card-val.flag { color: var(--color-warning); }
    .status-card-val.block { color: var(--color-danger); }

    /* Metadata details */
    .metadata-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 0.75rem;
    }

    .meta-item {
      background-color: #f9fafb;
      border: 1px solid var(--border-color);
      border-radius: 4px;
      padding: 0.625rem 0.875rem;
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
    }

    .meta-val {
      font-size: 1rem;
      font-weight: 600;
      font-family: var(--font-mono);
      color: var(--text-main);
    }

    /* Progress bars for categories */
    .category-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .category-row {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .category-meta {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
    }

    .category-name {
      text-transform: capitalize;
      color: #374151;
    }

    .category-score {
      font-family: var(--font-mono);
      font-weight: 600;
      color: var(--text-main);
    }

    .progress-track {
      width: 100%;
      height: 6px;
      background-color: #e5e7eb;
      border-radius: 2px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      width: 0%;
      transition: width 0.25s ease-out;
    }

    /* Highlighted Matches */
    .matches-section {
      border: 1px solid var(--border-color);
      background-color: #f9fafb;
      border-radius: 4px;
      padding: 1rem;
    }

    .matches-list {
      margin-top: 0.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
    }

    .match-tag {
      background-color: #ffffff;
      border: 1px solid var(--border-color);
      border-radius: 4px;
      padding: 0.375rem 0.625rem;
      font-size: 11px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .match-label {
      font-weight: 600;
      color: var(--color-danger);
    }

    .match-meta {
      font-family: var(--font-mono);
      color: var(--text-muted);
    }

    /* Normalized output */
    .normalized-box {
      font-family: var(--font-mono);
      font-size: 12px;
      background-color: #f3f4f6;
      border: 1px solid var(--border-color);
      border-radius: 4px;
      padding: 0.75rem;
      color: var(--text-main);
      white-space: pre-wrap;
      word-break: break-all;
    }

    footer {
      text-align: center;
      padding: 2rem;
      color: var(--text-muted);
      font-size: 11px;
      border-top: 1px solid var(--border-color);
      margin-top: auto;
      background-color: #ffffff;
    }

    /* Loader */
    .spinner {
      border: 2px solid rgba(255, 255, 255, 0.2);
      border-left-color: white;
      border-radius: 50%;
      width: 1rem;
      height: 1rem;
      animation: spin 0.8s linear infinite;
      display: none;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  </style>
</head>
<body>

  <header>
    <div class="brand-section">
      <div class="brand-logo">Ś</div>
      <div class="brand-title">Shuddhi Moderation Console</div>
      <div class="brand-version">v1.0.0</div>
    </div>
    <div class="header-nav">
      <a href="/v1/docs" class="nav-link" target="_blank">API Reference</a>
      <a href="/v1/openapi.json" class="nav-link" target="_blank">OpenAPI Specs</a>
      <div class="status-badge">
        <div class="status-dot"></div>
        Engine Active
      </div>
    </div>
  </header>

  <main>
    <!-- Left Column: Input Panel -->
    <section class="panel">
      <div class="panel-header">
        <h2 class="panel-title">
          Playground Parameters
        </h2>
      </div>

      <div class="form-group">
        <label for="apiKey">API Credentials (Bearer Key)</label>
        <input type="text" id="apiKey" value="shuddhi_dev_key" placeholder="Enter API authentication token">
      </div>

      <div class="input-row">
        <div class="form-group">
          <label for="policy">Policy Selection</label>
          <select id="policy">
            <option value="default" selected>Default Policy</option>
            <option value="strict">Strict Policy</option>
            <option value="relaxed">Relaxed Policy</option>
          </select>
        </div>
      </div>

      <div class="form-group">
        <label>Moderation Checks</label>
        <div class="checkbox-grid">
          <label class="checkbox-item"><input type="checkbox" id="check-profanity" checked> Profanity</label>
          <label class="checkbox-item"><input type="checkbox" id="check-pii" checked> PII (Secrets)</label>
          <label class="checkbox-item"><input type="checkbox" id="check-spam" checked> Spam</label>
          <label class="checkbox-item"><input type="checkbox" id="check-unicode" checked> Unicode Abuse</label>
          <label class="checkbox-item"><input type="checkbox" id="check-prompt" checked> Prompt Injection</label>
          <label class="checkbox-item"><input type="checkbox" id="check-toxicity" checked> AI Toxicity</label>
          <label class="checkbox-item"><input type="checkbox" id="check-hate" checked> AI Hate Speech</label>
          <label class="checkbox-item"><input type="checkbox" id="check-violence" checked> AI Violence</label>
          <label class="checkbox-item"><input type="checkbox" id="check-sexual" checked> AI Sexual Content</label>
          <label class="checkbox-item"><input type="checkbox" id="check-selfharm" checked> AI Self-Harm</label>
        </div>
      </div>

      <div class="form-group">
        <label for="textToModerate">Text Payload</label>
        <textarea id="textToModerate" placeholder="Enter text payload to normalize and evaluate..."></textarea>
      </div>

      <button id="btnSubmit" class="btn">
        <div class="spinner" id="submitSpinner"></div>
        <span id="btnText">Moderate Payload</span>
      </button>
    </section>

    <!-- Right Column: Results Panel -->
    <section class="panel">
      <div class="panel-header">
        <h2 class="panel-title">
          Analytics & Evaluation
        </h2>
      </div>

      <!-- Placeholder -->
      <div class="result-placeholder" id="placeholder">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3l-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.017-.22.032-.441.046-.662M3 12l-3 3m3-3l3 3"></path>
        </svg>
        <div>
          <p style="font-weight: 600; margin-bottom: 0.25rem; color: var(--text-main)">No Evaluation Yet</p>
          <p style="font-size: 0.875rem;">Input custom text and click Moderate to view analysis results.</p>
        </div>
      </div>

      <!-- Result Visualizer Container -->
      <div class="result-container" id="resultContainer">
        <!-- Safety Status Card -->
        <div class="status-card" id="statusCard">
          <div>
            <div class="status-card-label">Moderation Verdict</div>
            <div class="status-card-val" id="verdictText">ALLOW</div>
          </div>
          <div>
            <span id="safeStatusBadge" style="font-size: 11px; font-weight: 700; padding: 0.25rem 0.5rem; border-radius: 4px;">SAFE</span>
          </div>
        </div>

        <!-- Metadata Badges -->
        <div class="metadata-grid">
          <div class="meta-item">
            <label>Latency</label>
            <div class="meta-val" id="metaLatency">0ms</div>
          </div>
          <div class="meta-item">
            <label>Risk Index</label>
            <div class="meta-val" id="metaRisk">0%</div>
          </div>
          <div class="meta-item">
            <label>AI Provider</label>
            <div class="meta-val" id="metaProvider" style="text-transform: uppercase;">None</div>
          </div>
        </div>

        <!-- Normalised String -->
        <div class="form-group">
          <label>Normalized Output</label>
          <div class="normalized-box" id="normalizedText">No transformations applied.</div>
        </div>

        <!-- Category Progress Breakdown -->
        <div class="form-group">
          <label>Threat Vector Scores</label>
          <div class="category-list" id="categoryList">
            <!-- Dynamic rows will be inserted here -->
          </div>
        </div>

        <!-- Native Matches List -->
        <div class="matches-section" id="matchesSection" style="display: none;">
          <label>Matches Detected</label>
          <div class="matches-list" id="matchesList">
            <!-- Dynamic match tags -->
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer>
    &copy; 2026 CRINE Organization. Shuddhi Content Moderation Engine is licensed under the MIT License.
  </footer>

  <script>
    const btnSubmit = document.getElementById('btnSubmit');
    const submitSpinner = document.getElementById('submitSpinner');
    const btnText = document.getElementById('btnText');
    const placeholder = document.getElementById('placeholder');
    const resultContainer = document.getElementById('resultContainer');

    btnSubmit.addEventListener('click', async () => {
      const apiKey = document.getElementById('apiKey').value.trim();
      const policy = document.getElementById('policy').value;
      const text = document.getElementById('textToModerate').value;

      if (!text.trim()) {
        alert('Please enter some text payload to moderate');
        return;
      }

      // Gather checked categories
      const checksMap = {
        'check-profanity': 'profanity',
        'check-pii': 'pii',
        'check-spam': 'spam',
        'check-unicode': 'unicode',
        'check-prompt': 'promptInjection',
        'check-toxicity': 'toxicity',
        'check-hate': 'hate',
        'check-violence': 'violence',
        'check-sexual': 'sexual',
        'check-selfharm': 'selfharm'
      };

      const selectedChecks = [];
      for (const [id, value] of Object.entries(checksMap)) {
        if (document.getElementById(id).checked) {
          selectedChecks.push(value);
        }
      }

      // Show spinner & disable button
      btnSubmit.disabled = true;
      submitSpinner.style.display = 'block';
      btnText.textContent = 'Analyzing...';

      try {
        const response = await fetch('/v1/moderate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + apiKey
          },
          body: JSON.stringify({
            text: text,
            checks: selectedChecks,
            policy: policy
          })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error?.message || 'Moderation request failed');
        }

        renderResults(data);
      } catch (err) {
        alert('Error: ' + err.message);
      } finally {
        btnSubmit.disabled = false;
        submitSpinner.style.display = 'none';
        btnText.textContent = 'Moderate Payload';
      }
    });

    function renderResults(data) {
      placeholder.style.display = 'none';
      resultContainer.style.display = 'flex';

      // 1. Action Card Color class
      const card = document.getElementById('statusCard');
      const label = document.getElementById('verdictText');
      const badge = document.getElementById('safeStatusBadge');
      
      card.className = 'status-card';
      label.className = 'status-card-val';

      const action = data.action; // ALLOW, FLAG, BLOCK
      card.classList.add(action.toLowerCase());
      label.classList.add(action.toLowerCase());
      label.textContent = action;

      if (data.safe) {
        badge.textContent = 'SAFE';
        badge.style.backgroundColor = 'var(--color-success)';
        badge.style.color = '#fff';
      } else {
        badge.textContent = 'FLAGGED';
        badge.style.backgroundColor = action === 'BLOCK' ? 'var(--color-danger)' : 'var(--color-warning)';
        badge.style.color = '#fff';
      }

      // 2. Metadata details
      document.getElementById('metaLatency').textContent = data.processingTimeMs + 'ms';
      document.getElementById('metaRisk').textContent = data.risk + '%';
      document.getElementById('metaProvider').textContent = data.provider || 'none';
      document.getElementById('normalizedText').textContent = data.normalizedText || '';

      // 3. Render categories progress bars
      const list = document.getElementById('categoryList');
      list.innerHTML = '';

      const colors = {
        profanity: 'var(--color-warning)',
        pii: 'var(--color-danger)',
        spam: '#a5b4fc',
        unicode: 'var(--color-warning)',
        promptInjection: 'var(--color-danger)',
        toxicity: 'var(--color-danger)',
        hate: 'var(--color-danger)',
        threats: 'var(--color-danger)',
        violence: 'var(--color-danger)',
        sexual: 'var(--color-danger)',
        selfharm: 'var(--color-danger)'
      };

      if (data.categories && data.categories.length > 0) {
        data.categories.forEach(cat => {
          const row = document.createElement('div');
          row.className = 'category-row';

          const pct = Math.round(cat.score * 100);
          const fillColors = {
            allow: 'var(--color-success)',
            flag: 'var(--color-warning)',
            block: 'var(--color-danger)'
          };
          
          let color = 'var(--color-success)';
          if (pct >= 80) {
            color = 'var(--color-danger)';
          } else if (pct >= 50) {
            color = 'var(--color-warning)';
          }

          row.innerHTML = \`
            <div class="category-meta">
              <span class="category-name">\${cat.name}</span>
              <span class="category-score">\${pct}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width: \${pct}%; background-color: \${color};"></div>
            </div>
          \`;
          list.appendChild(row);
        });
      }

      // 4. Render native matches list
      const section = document.getElementById('matchesSection');
      const matchesList = document.getElementById('matchesList');
      matchesList.innerHTML = '';

      if (data.matches && data.matches.length > 0) {
        section.style.display = 'block';
        data.matches.forEach(m => {
          const item = document.createElement('div');
          item.className = 'match-tag';
          item.innerHTML = \`
            <span class="match-label">\${m.detector} (\${m.type})</span>
            <span class="match-meta">Value: "\${m.value}" | Conf: \${m.confidence}</span>
          \`;
          matchesList.appendChild(item);
        });
      } else {
        section.style.display = 'none';
      }
    }
  </script>
</body>
</html>`;
}
