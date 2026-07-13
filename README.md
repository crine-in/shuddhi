# Shuddhi Content Moderation Engine

Shuddhi is a modular, high-performance, self-hostable content moderation engine built with **Node.js 22+**, **TypeScript**, and **Hono**.

Unlike naive profanity lists, Shuddhi acts as a complete content-safety pipeline that intercepts unicode exploits, homoglyphs, leetspeak, spam, PII leakage, prompt injections, and leverages Cloudflare Workers AI (**Llama Guard 3**) for semantic safety.

---

## ⚡ Key Features

- 🚀 **Zero-Overhead Validation**: Handcrafted type assertion guards—no heavy external validation libraries (no Zod, no Vite dependencies).
- ⚙️ **Fully Modular Pipeline**: Easily plugin new detectors or normalizers.
- 🧹 **Obfuscation-Resistant Normalization**:
  - **Unicode Cleanser**: Detects and strips hidden zero-width joiners, bidirectionality tricks, and invisible characters.
  - **Homoglyph Normalizer**: Unifies visually confusable Cyrillic/Greek symbols back to Latin (e.g., `аpple` $\rightarrow$ `apple`).
  - **Leetspeak Translator**: Translates character swaps (`sh1t` $\rightarrow$ `shit`).
  - **Whitespace Collapsing**: Trims and collapses multiple lines, spaces, and formatting spaces.
- 🛡️ **Built-in Local Detectors**:
  - **Profanity Filter**: Obfuscation-resistant check.
  - **PII Detector**: Scans for emails, phone numbers, credit cards, JWTs, AWS credentials, and API tokens.
  - **Spam Engine**: Detects SHOUTING caps, advertisement patterns, excessive emoji density, and repeating text blocks.
  - **Unicode Abuse**: Flags mixed-script word attempts (e.g., mixing Cyrillic and Latin script).
  - **Prompt Injection**: Intercepts jailbreaks and system instruction overrides.
- 🤖 **Workers AI Integration**: Semantic safety via Llama Guard 3.
- 📋 **Dynamic Policy Engine**: Configure `strict`, `default`, or `relaxed` rules mapping risk levels to `ALLOW`, `FLAG`, or `BLOCK` actions.
- 📚 **Interactive Docs**: Integrated with Scalar API documentation.

---

## 🏗️ Architecture

```mermaid
graph TD
    Input[Moderate Request] --> Normalization[Normalization Pipeline]
    Normalization --> Z[Unicode / Whitespace / Homoglyphs / Leetspeak]
    Z --> Local[Local Detectors Parallel Run]
    Local --> Profanity[Profanity Detector]
    Local --> PII[PII Detector]
    Local --> Spam[Spam Detector]
    Local --> Unicode[Unicode Abuse]
    Local --> Prompt[Prompt Injection]
    Z --> AI{AI Check Needed?}
    AI -- Yes --> WorkersAI[Cloudflare Workers AI Llama Guard 3]
    AI -- No --> Engine[Engine Evaluator]
    WorkersAI --> Engine
    Profanity --> Engine
    PII --> Engine
    Spam --> Engine
    Unicode --> Engine
    Prompt --> Engine
    Engine --> Policy[Policy Engine Evaluator]
    Policy --> Result[ALLOW / FLAG / BLOCK Response]
```

---

## 🛠️ Quick Start

### Prerequisites

- Node.js 22+
- npm (or yarn / pnpm)

### Installation

1. Clone the project and install:

   ```bash
   git clone https://github.com/CRINE/shuddhi.git
   cd shuddhi
   npm install
   ```

2. Configure environment:
   Create a `.env` file based on `.env.example`:

   ```env
   PORT=3000
   NODE_ENV=development
   SHUDDHI_API_KEYS=your_secret_api_key

   # For Llama Guard 3 (Optional)
   CLOUDFLARE_ACCOUNT_ID=your_cloudflare_id
   CLOUDFLARE_API_TOKEN=your_cloudflare_token
   ```

3. Run in development:

   ```bash
   npm run dev
   ```

4. Build and start for production:
   ```bash
   npm run build
   npm start
   ```

---

## 🎯 API Endpoints

All API endpoints are prefixed with `/v1`. Moderation routes require authorization.

### Authenticating Requests

Provide your API key in the authorization header:

```http
Authorization: Bearer your_secret_api_key
```

### 1. Moderate Text (`POST /v1/moderate`)

Moderates a single block of text.

**Request Body:**

```json
{
  "text": "Get a FREE bonus click here! Contact test@user.com",
  "checks": ["spam", "pii"],
  "policy": "default"
}
```

**Response (200 OK):**

```json
{
  "safe": false,
  "severity": 0.85,
  "risk": 85,
  "action": "FLAG",
  "categories": [
    { "name": "spam", "score": 0.85 },
    { "name": "pii", "score": 1.0 }
  ],
  "matches": [
    {
      "detector": "pii",
      "type": "email",
      "value": "test@user.com",
      "confidence": 1,
      "position": { "start": 37, "end": 50 }
    },
    {
      "detector": "spam",
      "type": "advertisement",
      "value": "free bonus",
      "confidence": 0.8
    }
  ],
  "provider": "none",
  "processingTimeMs": 3,
  "normalizedText": "Get a FREE bonus click here! Contact test@user.com"
}
```

### 2. Batch Moderate (`POST /v1/moderate/batch`)

Moderates multiple strings simultaneously.

**Request Body:**

```json
{
  "texts": ["This is safe text", "f u c k obfuscation trick"],
  "checks": ["profanity"]
}
```

---

## 🧪 Testing and Quality Control

### Run Tests

Shuddhi uses Node's native test runner.

```bash
npm run test
```

### Formatting & Linting

Enforced strictly using Biome.

```bash
# Check code style, format, and linters
npm run check

# Auto-format codebase
npm run format
```

---

## 📄 License

This project is licensed under the MIT License. See [LICENSE](/LICENSE) for details.
