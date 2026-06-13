Agentic KYC Platform - Frontend

Frontend application for the Agentic KYC Platform built with React, TypeScript, and Lovable.

Features

- Enterprise KYC investigation dashboard
- Document upload portal
- Real-time agent workflow visualization
- Investigation timeline
- Risk intelligence panel
- Human review workbench
- Compliance decision tracking
- Live WebSocket updates

Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Lovable
- WebSockets

Setup

Clone Repository

git clone https://github.com/075Purushottam/Lovable_Agentic_KYC.git

cd Lovable_Agentic_KYC

Install Dependencies

npm install

Environment Configuration

Create a .env file:

VITE_BACKEND_URL=http://localhost:8000

Run Application

npm run dev

Frontend will start at:

http://localhost:5173

Backend Requirement

This frontend requires the backend service to be running:

Backend Repository:

https://github.com/075Purushottam/Agentic-KYC-Platform-Backend

Start backend before launching investigations.

Workflow

1. Upload customer documents
2. Start investigation
3. Observe AI agent execution
4. Review findings and risk signals
5. Approve or escalate cases
6. Generate compliance outcome

Architecture

Document Upload

↓

Agent Workflow Visualization

↓

Real-Time Event Streaming

↓

Human Review

↓

Compliance Decision

License

MIT
