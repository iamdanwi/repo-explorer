import os
from typing import List, Dict
from langchain_ollama import OllamaEmbeddings, ChatOllama
from langchain_chroma import Chroma
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_classic.chains import ConversationalRetrievalChain
from langchain_core.documents import Document

# Initialize Ollama Embeddings
ollama_api_key = os.getenv("OLLAMA_API_KEY")
ollama_headers = {"Authorization": f"Bearer {ollama_api_key}"} if ollama_api_key else None
ollama_base_url = os.getenv("OLLAMA_BASE_URL")

# Initialize Ollama Embeddings
# Use local embedding model as the cloud model is likely a chat model
embeddings = OllamaEmbeddings(
    model="nomic-embed-text:latest",
    # No base_url or headers -> defaults to localhost
)

# Initialize Chroma (Persistent)
PERSIST_DIRECTORY = "./chroma_db"

def get_vectorstore():
    return Chroma(
        collection_name="repo-explorer",
        embedding_function=embeddings,
        persist_directory=PERSIST_DIRECTORY
    )

def ingest_documents(files: List[Dict[str, str]]):
    documents = []
    for file in files:
        doc = Document(page_content=file["content"], metadata={"source": file["path"]})
        documents.append(doc)
    
    text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
    texts = text_splitter.split_documents(documents)
    
    # Store in Chroma
    vectorstore = get_vectorstore()
    vectorstore.add_documents(texts)

def chat_with_repo(query: str, history: List[dict] = []):
    vectorstore = get_vectorstore()
    llm = ChatOllama(
        model="gpt-oss:120b-cloud", 
        temperature=0,
        base_url=ollama_base_url,
        client_kwargs={"headers": ollama_headers} if ollama_headers else {}
    )
    
    # Convert history to tuple list for LangChain
    chat_history = [(h["role"], h["content"]) for h in history if h["role"] in ["user", "assistant"]]
    
    qa = ConversationalRetrievalChain.from_llm(
        llm=llm,
        retriever=vectorstore.as_retriever(),
        return_source_documents=True
    )
    
    result = qa.invoke({"question": query, "chat_history": chat_history})
    
    sources = []
    for doc in result.get("source_documents", []):
        sources.append({
            "content": doc.page_content,
            "metadata": doc.metadata
        })
        
    return {"answer": result["answer"], "sources": sources}

def generate_readme(repo_url: str):
    query = "Generate a comprehensive README.md for this repository. Include sections for Introduction, Features, Installation, Usage, and Project Structure based on the code."
    return chat_with_repo(query, [])
