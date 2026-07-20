import re
import fitz  # PyMuPDF


def extract_text_from_pdf(file_path: str) -> str:
    """Extract and lightly clean text from every page of a PDF pitch deck."""
    doc = fitz.open(file_path)
    pages = []
    for page_num, page in enumerate(doc, start=1):
        raw = page.get_text("text")
        pages.append(f"\n--- Slide {page_num} ---\n{raw}")
    doc.close()
    full_text = "\n".join(pages)
    return _clean_text(full_text)


def _clean_text(text: str) -> str:
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def chunk_text(text: str, chunk_size: int = 1000, overlap: int = 150) -> list[str]:
    """Simple sliding-window chunker used before embedding into Chroma."""
    words = text.split()
    chunks = []
    start = 0
    while start < len(words):
        end = start + chunk_size
        chunk = " ".join(words[start:end])
        chunks.append(chunk)
        start += chunk_size - overlap
    return chunks
