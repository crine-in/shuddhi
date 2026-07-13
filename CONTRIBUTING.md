# Contributing to Shuddhi

Thank you for your interest in contributing to Shuddhi! As a self-hostable, high-performance moderation engine, we strive to build code that is fast, robust, and clean.

Please read the following guidelines to ensure a smooth contribution process.

## Local Setup

Ensure you have Node.js 22+ installed on your machine.

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/CRINE/shuddhi.git
   cd shuddhi
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy `.env.example` to `.env` (create one if not present) and supply appropriate values:
   ```bash
   PORT=3000
   NODE_ENV=development
   SHUDDHI_API_KEYS=your_key_1,your_key_2
   
   # Optional: Cloudflare Worker AI keys
   CLOUDFLARE_ACCOUNT_ID=
   CLOUDFLARE_API_TOKEN=
   ```

4. **Run Development Server**:
   ```bash
   npm run dev
   ```

## Coding & Architecture Guidelines

* **TypeScript**: Write strictly-typed TypeScript. Avoid using the `any` keyword.
* **Hono**: Use Hono's native HTTP handlers.
* **No Zod / No Vite**: Do not import or bundle `zod` or `vitest` libraries. Keep the dependency footprint extremely lean.
* **Biome Linter/Formatter**: Ensure your changes conform to the Biome configuration.
  - Run `npm run check` to check and apply lint/format fixes.
  - Run `npm run lint` to check specifically for linter issues.
  - Run `npm run format` to auto-format the codebase.

## Running Tests

Shuddhi utilizes Node.js's native test runner (`node:test`) and assertion module (`node:assert`).

* **Run all tests**:
  ```bash
  npm run test
  ```
* **Run in watch mode**:
  ```bash
  npm run test:watch
  ```

All code contributions must have accompanying unit or integration tests within the `tests/` directory.

## Writing a Custom Detector

Shuddhi features a plug-and-play architecture for text detectors. To add a new detector:

1. Create a directory under `src/detectors/yourDetectorName/`.
2. Implement the `Detector` interface defined in `src/types/index.ts`:
   ```typescript
   export interface Detector {
     readonly id: string;
     readonly name: string;
     readonly version: string;
     priority(): number;
     isEnabled(): boolean;
     detect(text: string, context?: DetectorContext): Promise<DetectorResult | null>;
   }
   ```
3. Register your detector in `src/detectors/index.ts` within the `getLocalDetectors()` exporter.
4. Add test cases under `tests/detectors.test.ts` or as a new test file.

## Pull Request Process

1. Create a descriptive branch (e.g., `feature/custom-detector` or `bugfix/regex-bounds`).
2. Make your code changes.
3. Validate that `npm run check` passes with 0 warnings/errors.
4. Validate that `npm run test` passes completely.
5. Compile the production build via `npm run build`.
6. Submit a Pull Request detailing the changes made, verification results, and any design context.
