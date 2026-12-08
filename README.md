# KRISHI360 AI & Business Stock Engine

## Vertical & Industry Focus
Industries: Agri-business decision intelligence and supply chain optimisation.

## Problem Statement
Small manufacturers, distributors, agri-traders, farmer producer organizations (FPOs), and farmer groups lack accessible, integrated tools to decide whether to sell, hold, or reorder produce and inventory. Consequently, working capital gets locked in the wrong stock, while perishables face spoilage risks and suboptimal market realization.

## Target Audience & Personas
1. **Excel-driven auto-parts maker / small manufacturer**: Tracking parts inventory and reorder cycles manually.
2. **Pharma distributor**: Monitoring stock health, expiry risks, and distribution batch thresholds.
3. **Agri-trader / FPO leader**: Managing godown storage batches, market price trends, and collective lot matching.
4. **Smallholder farmer**: Seeking localized crop advice, weather-based irrigation suggestions, and transparent mandi selling guidance.

---

## Core Engines & Modules

### 1. Business Stock Engine
- **ABC-XYZ Inventory Classification**: Categorizes stock items by consumption value (ABC: A top 80%, B next 15%, C bottom 5%) and demand variability (XYZ: X steady, Y fluctuating, Z erratic).
- **Dead Stock & Stockout Risk Analysis**: Identifies dormant inventory lines and calculates days-to-stockout based on average daily consumption.
- **Safety Stock & EOQ (Economic Order Quantity)**: Computes buffer inventory requirements and optimal replenishment batch sizes.
- **Expiry Risk & Perishability Tracking**: Flags batches approaching critical storage lifespan thresholds.

### 2. Agri Mode Modules
- **Today's Decision Support**: Evaluates modal mandi prices against break-even thresholds, weather forecasts (rain warnings affecting drying/transport), and godown cover to recommend **SELL NOW**, **HOLD**, or **WAIT FOR BETTER MARKET** with confidence scoring and rules transparency.
- **CropDoctor AI**: Vision-based plant pathology triage powered by Gemini Vision.
- **MandiSmart / MandiLens**: APMC mandi price comparison, transport cost estimation, FPO collective lot publishing, and verified buyer matching.
- **JalSense**: Soil moisture monitoring and irrigation scheduling.
- **GrainGuard**: Storage temperature and humidity threshold monitoring.
- **SchemeSaathi**: Government agricultural scheme discovery and application tracking.

---

## Rules, Formulas & Thresholds
- **Break-Even Margin Check**: Minimum margin for immediate sell (`MIN_MARGIN_FOR_SELL_PCT` = 15% above break-even).
- **Critical Stock Cover**: Inventory cover below 7 days triggers urgent stockout warnings.
- **Weather Threat Evaluation**: Incoming rain indicators or IMD rain alerts restrict open-air transport and favor immediate secure dispatch or hold.
- **Confidence Scoring**: High when all signals (price margin, weather, inventory cover) align; Medium when signals conflict; Low when demo sample data is flagged or missing.

---

## Data Sources & Live vs. Fallback Strategy
- **`data.gov.in` (Agmarknet)**: Live APMC wholesale mandi price feeds. Falls back gracefully to sample datasets when API quotas or keys are unconfigured.
- **Open-Meteo**: Regional meteorological weather forecasts. Falls back to regional meteorological baselines.
- **Gemini API**: Used exclusively for text reasoning, chat copilot, and crop vision triage.

---

## Local Development & Environment Setup
1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env` based on `.env.example`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_placeholder
   DATAGOV_API_KEY=your_datagov_key_placeholder
   DATAGOV_RESOURCE_ID=your_resource_id_placeholder
   ```
3. Start the development server on port 3000:
   ```bash
   npm run dev
   ```

---

## Security Notes
- All inputs are strictly validated and length-limited using Zod schemas.
- Upstream requests include strict timeouts.
- No private API keys or secrets are exposed to browser client code.

---

## Testing Summary
- Automated test suites verify decision outcomes, signal conflicts, and fallback handling. Run tests with:
  ```bash
  npm test
  ```

---

## Assumptions & Limitations
- Scenario data includes synthetic demonstration records for offline evaluation.
- Mandi price feeds fall back to sample baseline tables when external government API endpoints are unreachable.
- Recommendations constitute decision support intelligence and do not replace professional agronomic or financial advice.
