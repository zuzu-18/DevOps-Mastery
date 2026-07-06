import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from qdrant_client import QdrantClient
import redis
from openai import OpenAI

app = FastAPI(title="Enterprise RAG Backend API")

# Configuration from Environment Variables (injected by docker-compose/kubernetes)
QDRANT_URL = os.getenv("QDRANT_URL", "http://localhost:6333")
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

# Initialize Infrastructure Clients
try:
    qdrant = QdrantClient(url=QDRANT_URL)
    cache = redis.from_url(REDIS_URL, decode_responses=True)
    llm_client = OpenAI(api_key=OPENAI_API_KEY)
except Exception as e:
    print(f"Startup warning: External dependencies might not be ready -> {e}")

class QueryRequest(BaseModel):
    query: str

@app.get("/health")
def health_check():
    """Liveness probe endpoint for Kubernetes/Docker."""
    return {
        "status": "healthy",
        "qdrant": "connected" if qdrant else "disconnected",
        "redis": cache.ping() if cache else False
    }

@app.post("/api/v1/ask")
def ask_rag(request: QueryRequest):
    """
    Core RAG Endpoint:
    1. Checks Redis cache to reduce latency and API costs.
    2. Converts query to embeddings via OpenAI.
    3. Performs vector search in Qdrant.
    4. Generates an answer using the retrieved context.
    """
    query = request.query
    
    # 1. Semantic Cache check
    cached_response = cache.get(f"rag_cache:{query}")
    if cached_response:
        return {"answer": cached_response, "source": "redis_cache"}
    
    # 2. Embedding Generation
    try:
        embedding_res = llm_client.embeddings.create(
            input=query,
            model="text-embedding-ada-002"
        )
        vector = embedding_res.data[0].embedding
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"LLM Embedding Error: {str(e)}")

    # 3. Vector Database Search (Retrieval)
    try:
        search_result = qdrant.search(
            collection_name="company_knowledge",
            query_vector=vector,
            limit=3
        )
        context = "\n".join([hit.payload.get("text", "") for hit in search_result])
    except Exception:
        # Fallback if Qdrant isn't populated yet
        context = "No specific context found in vector database."

    # 4. LLM Generation
    prompt = f"Answer the user's question based strictly on this context:\n{context}\n\nQuestion: {query}"
    
    try:
        response = llm_client.chat.completions.create(
            model="gpt-4",
            messages=[
                {"role": "system", "content": "You are a helpful internal corporate AI assistant."},
                {"role": "user", "content": prompt}
            ]
        )
        final_answer = response.choices[0].message.content
        
        # 5. Save to Cache (TTL 1 hour)
        cache.setex(f"rag_cache:{query}", 3600, final_answer)
        
        return {"answer": final_answer, "source": "llm_generated"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"LLM Generation Error: {str(e)}")
