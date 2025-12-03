# Repo Explorer

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-009688)](https://fastapi.tiangolo.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6.0-47A248)](https://www.mongodb.com/)

**Repo Explorer** is an intelligent developer tool that allows you to have a conversation with any GitHub repository. By leveraging RAG (Retrieval-Augmented Generation) and LLMs, it helps you understand codebases faster, find bugs, and generate documentation effortlessly.

![Repo Explorer Screenshot](/client/public/screenshot.png)

## Features

-   **Chat with Codebase**: Ask questions about architecture, specific functions, or logic flow.
-   **Smart Ingestion**: Automatically clones, processes, and embeds repository content for semantic search.
-   **README Generator**: Generate comprehensive README files for any project with a single click.
-   **Secure Authentication**: User accounts and data persisted securely using MongoDB.
-   **Dark Mode**: Fully responsive UI with seamless light/dark mode switching.

## Tech Stack

### Frontend
-   **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
-   **UI Library**: [shadcn/ui](https://ui.shadcn.com/)
-   **Styling**: Tailwind CSS
-   **State Management**: React Context + Hooks

### Backend
-   **API**: [FastAPI](https://fastapi.tiangolo.com/) (Python)
-   **LLM Orchestration**: [LangChain](https://www.langchain.com/)
-   **Vector Store**: [Pinecone](https://www.pinecone.io/)
-   **Database**: [MongoDB](https://www.mongodb.com/)
-   **AI Models**: Ollama (Local) / Gemini (Cloud)

## Getting Started

### Prerequisites

-   Node.js 18+
-   Python 3.10+
-   MongoDB instance (Local or Atlas)
-   Pinecone API Key
-   Ollama (for local inference)

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/repo-explorer.git
    cd repo-explorer
    ```

2.  **Setup Backend**
    ```bash
    cd server
    python -m venv venv
    source venv/bin/activate  # On Windows: venv\Scripts\activate
    pip install -r requirements.txt
    ```
    Create a `.env` file in `server/` with your API keys (Pinecone, MongoDB, etc.).

3.  **Setup Frontend**
    ```bash
    cd client
    npm install
    ```

### Running the Application

1.  **Start the Backend Server**
    ```bash
    # In server/ directory
    uvicorn main:app --reload
    ```

2.  **Start the Frontend Client**
    ```bash
    # In client/ directory
    npm run dev
    ```

3.  Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1.  **Sign Up/Login**: Create an account to save your sessions.
2.  **Ingest a Repo**: Paste a GitHub URL (e.g., `https://github.com/facebook/react`) into the chat.
3.  **Start Chatting**: Ask "How does the reconciliation algorithm work?" or "Where is the entry point?".
4.  **Generate Docs**: Switch to the README tab to generate documentation for the repo.

## Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
