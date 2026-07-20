import chromadb
from langchain_google_genai import GoogleGenerativeAIEmbeddings

from app.core.config import settings


_client = chromadb.PersistentClient(
    path=settings.CHROMA_PERSIST_DIR
)


_embedding_model = GoogleGenerativeAIEmbeddings(
    model=settings.EMBEDDING_MODEL,
    google_api_key=settings.GEMINI_API_KEY
)
print("Embedding Model =", settings.EMBEDDING_MODEL)


class GeminiEmbeddingFunction:
    def __call__(self, input):
        embeddings = _embedding_model.embed_documents(input)
        return embeddings


_embedding_fn = GeminiEmbeddingFunction()


def get_or_create_collection(name: str):
    return _client.get_or_create_collection(
        name=name,
        embedding_function=_embedding_fn
    )


def index_chunks(
    collection_name: str,
    chunks: list[str],
    metadata: dict | None = None
):
    """
    Embed and store text chunks.
    """

    collection = get_or_create_collection(collection_name)

    ids = [
        f"{collection_name}-{i}"
        for i in range(len(chunks))
    ]

    metadatas = [
        metadata or {}
        for _ in chunks
    ]

    collection.add(
        documents=chunks,
        ids=ids,
        metadatas=metadatas
    )


def query_collection(
    collection_name: str,
    query: str,
    n_results: int = 5
):

    collection = get_or_create_collection(collection_name)

    if collection.count() == 0:
        return []

    results = collection.query(
        query_texts=[query],
        n_results=min(
            n_results,
            collection.count()
        )
    )

    documents = results.get(
        "documents",
        [[]]
    )

    return documents[0] if documents else []


def index_knowledge_base():
    collection = get_or_create_collection("vc_knowledge_base")
    if collection.count() > 0:
        return

    from app.rag.knowledge_seed import KNOWLEDGE_DOCS

    index_chunks(
        "vc_knowledge_base",
        KNOWLEDGE_DOCS,
        metadata={
            "source": "knowledge_base"
        }
    )