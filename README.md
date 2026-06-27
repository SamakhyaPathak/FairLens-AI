# FairLens AI: Ethical Intelligence Auditor

[![Responsible AI](https://img.shields.io/badge/Responsible%20AI-Framework-8A2BE2)](https://ai.google/responsibility/)
[![Backend](https://img.shields.io/badge/Backend-FastAPI-009688)](https://fastapi.tiangolo.com/)
[![Frontend](https://img.shields.io/badge/Frontend-React-61DAFB)](https://reactjs.org/)

## Overview

**FairLens AI** is a professional-grade, full-stack auditing platform designed to detect, measure, and remediate algorithmic bias in machine learning datasets. It leverages advanced natural language processing APIs for automated ethical analysis and context-aware remediation matrices, providing data scientists and engineering teams with an interactive, end-to-end dashboard for responsible AI development.

---

## Technical Stack

- **Frontend**: React (TypeScript), Tailwind CSS (Vite), Framer Motion, Recharts, jsPDF.
- **Backend**: Python, FastAPI, Pandas, NumPy, Uvicorn.
- **AI Core**: Google Gemini API for automated diagnostic reporting and dynamic remediation strategies.
- **Persistence Framework**: Local Storage session adapter with decoupled validation modules.

---

## System Architecture & Client-Side Design

### Autonomous Workspace Runtime
To minimize unnecessary cloud overhead and ensure instantaneous processing, FairLens AI utilizes an efficient **Workspace Runtime Architecture**:
1. **Local-First Processing**: Datasets are parsed entirely within the client application container using streamlined CSV engines (`papaparse`), reducing external latency spikes.
2. **Dynamic Local Persistence**: Sessions and metrics adapt automatically to the sandbox environment, allowing teams to generate detailed analytical breakdowns instantly without forcing mandatory network-dependent authentication barriers.

### Secure Local Sandboxing
Data architecture flows are kept local and decoupled to preserve privacy during rapid validation testing. Write operations are guarded by parsing schemas that validate data dimensions and handle edge cases, ensuring strict computational containment prior to reporting metrics.

---

## Responsible AI Logic & Metrics

The analytical engine calculates three primary fairness dimensions:
1. **Demographic Parity Gap**: Evaluates absolute statistical independence by calculating the flat variance margin between selection rates across protected and privileged demographic groups.
2. **Disparate Impact Ratio**: A ratio-based test checking for systemic selection skew using the institutional compliance thresholds (the "80% / four-fifths rule").
3. **Equalized Odds Gap**: Ensures error-rate balance by optimizing predictors to display matching True Positive and False Positive rates across all group vectors simultaneously.

---

## Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- Gemini API Key

### Installation

1. **Clone the repository**:
   ```bash
   git clone [https://github.com/your-username/fairlens-ai.git](https://github.com/your-username/fairlens-ai.git)
   cd fairlens-ai
   ```

2. **Backend Setup**:
   ```bash
   # Initialize your Python virtual environment
   .\backend\venv\Scripts\python.exe -m pip install -r backend/requirements.txt
   ```

3. **Frontend Setup**:
   ```bash
   cd frontend
   npm install
   ```

4. **Environment Configuration**:
   Create a .env file inside your frontend root directory and add your GEMINI_API_KEY.

5. **Running the Application**:

     - **Start Backend Terminal**:
      ```bash
      .\backend\venv\Scripts\python.exe backend/main.py
      ```

     - **Start Frontend Terminal**:
      ```bash
      npm run dev
      ```

---

## Contributing

We strictly follow **SDE-style structured commits** (Conventional Commits). Please ensure your code adheres to:
- **CamelCase** for all Frontend TypeScript variables and components.
- **Snake_case** for all Backend Python logic and dataframes.
- **Math Integrity**: Always incorporate safety checks to handle empty groups or division-by-zero scenarios gracefully during metric processing.

---

## License
MIT License - Full-Stack Ethical Auditing Framework.
