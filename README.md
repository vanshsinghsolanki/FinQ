# FinQ

FinQ helps you see how a loan payment or savings target is calculated. Each result includes the formula, the numbers substituted into it and a step-by-step explanation. All seven calculators run in your browser without an API key.

[Run locally](#run-locally) · [Calculator logic](src/utils/calculators.ts) · [Tests](src/utils/calculators.test.ts) · [Chat API](server.ts)

![FinQ showing a ₹5 lakh loan, monthly instalment, total interest and the steps behind the answer](docs/finq-emi.png)

## Try the loan example

Open **Calculators → EMI Calculator**. Keep the default loan of **₹5,00,000** at **9%** annual interest over **60 months** and select **Calculate**.

| Monthly payment | Total interest | Total repayment |
| ---: | ---: | ---: |
| ₹10,379.18 | ₹1,22,750.66 | ₹6,22,750.66 |

Now change the interest rate to **0%**. The monthly payment falls to **₹8,333.33**. The [calculation](src/utils/calculators.ts#L155-L209) handles this case separately because the standard loan formula would divide by zero. Totals use the unrounded monthly payment.

The other six tools cover simple interest, compound interest, monthly investments (SIP), savings goals, profit and loss, and percentages.

## Run locally

Tested with Node.js 24 and npm 11. Run these commands from a terminal.

```sh
git clone https://github.com/vanshsinghsolanki/FinQ.git
cd FinQ
npm install --no-save esbuild@0.28.2
node --import tsx server.ts
```

Open [localhost:3000](http://localhost:3000). The install command resolves a version conflict between Vite 8 and the esbuild version in `package.json` without editing the manifest.

### Optional finance chat

To enable chat, set `GROQ_API_KEY` in a local `.env` file in the project root and restart the server. Keep the key on the server and out of Git. The default model is `qwen/qwen3-32b`. Set `GROQ_MODEL` to override it.

The browser saves chat history locally. Chat requests can send your message and recent conversation to Groq, so use sample data and leave out personal financial information. Treat replies as educational explanations.

## How it works

| Component | Responsibility |
| --- | --- |
| [React interface](src/components/CalculatorsView.tsx) | Collects inputs and displays the formula, breakdown and result. |
| [TypeScript calculations](src/utils/calculators.ts) | Validates numbers and calculates each result independently of chat. |
| [Express server](server.ts) | Serves the app, reports configuration at `GET /api/health` and handles `POST /api/chat`. |
| [Chat validation](src/utils/financeGuard.ts) | Checks request structure and filters off-topic messages before contacting the model. |

## Verify the project

```sh
node --import tsx --test src/utils/*.test.ts
npm run lint
npm run build
```

The tests cover [calculator results](src/utils/calculators.test.ts), [chat validation](src/utils/financeGuard.test.ts) and [Markdown rendering](src/utils/markdown.test.ts). The lint script runs the TypeScript compiler without emitting files. The build command bundles the web client.

The separate [Python chatbot](FinQ-Chatbot/README.md) has its own setup instructions.
