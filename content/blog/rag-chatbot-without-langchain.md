---
title: Building a RAG chatbot without LangChain
date: 2026-12-18
summary: How I built a "chat with your PDF" app from scratch with FastAPI, ChromaDB and Groq, what chunking taught me, and what I'd fix next.
tags: [rag, python, fastapi, llm]
---

Frameworks like LangChain can give you a working "chat with your PDF" app in
about twenty lines. I deliberately didn't use one. I wanted to see every step
of retrieval-augmented generation (RAG) myself: how text becomes chunks, how
chunks become vectors, and why the model sometimes answers with confidence from
the wrong paragraph.

The result is [RAG Chatbot](https://github.com/VaishnaviPujari04/RAG_Chatbot):
a FastAPI backend, a ChromaDB vector store, Groq's Llama 3.1 for answers, and a
plain HTML page to chat from. The backend is a single ~220-line file. Here is
how it works and what I learned building it.

## The pipeline in one paragraph

You upload a PDF. The server extracts the text, splits it into overlapping
chunks and stores them in ChromaDB, which turns each chunk into an embedding.
When you ask a question, ChromaDB embeds the question the same way, returns the
three closest chunks, and I paste those into a prompt that tells the model to
answer **only** from that context. The answer comes back with the chunks it
was based on.

```
upload → extract text → chunk → embed + store
question → embed → top-3 chunks → grounded prompt → Llama 3.1 → answer + sources
```

## Step 1: getting clean text out of a PDF

PDF text extraction is messier than you'd expect: random line breaks, double
spaces, words glued together where the font changed. I use `pypdf`, join all
pages, and collapse every run of whitespace into a single space:

```python
def extract_text_from_pdf(pdf_path):
    reader = PdfReader(pdf_path)
    full_text = ""
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            full_text += page_text + " "

    cleaned = re.sub(r'\s+', ' ', full_text).strip()
    return cleaned
```

If fewer than 50 characters come out, the PDF is almost certainly a scanned
image, and the API says so instead of failing silently later.

## Step 2: chunking, where most of the quality comes from

Chunking is where I spent most of my time. If chunks are too big, the
retrieved context is full of noise. If they're too small, the answer gets split
across chunks that never come back together. Naive fixed-size chunks also cut
sentences in half, and half a sentence embeds badly.

My chunker is a sliding window of about 800 characters with 150 characters of
overlap. Before cutting, it looks back over the last 100 characters for a full
stop, so chunks end on sentence boundaries whenever possible:

```python
def general_chunk_text(text, chunk_size=800, overlap=150):
    chunks = []
    start = 0
    text_length = len(text)

    while start < text_length:
        end = start + chunk_size

        if end < text_length:
            search_zone_start = max(start, end - 100)
            search_zone = text[search_zone_start:end]
            last_period = search_zone.rfind('.')

            if last_period != -1:
                end = search_zone_start + last_period + 1

        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)

        start = end - overlap
        if start >= text_length:
            break

    return chunks
```

The overlap matters more than it looks. If a key sentence straddles two
chunks, the overlap means at least one of them contains it whole.

### The experiment that taught me the most

My test document was a set of notes on ten different kinds of RAG. Every
section talked about "retrieval", "context" and "generation", so the sections
looked almost identical to the embedding model. A question about *Adaptive
RAG* would sometimes retrieve the section on *Corrective RAG*.

So I wrote a small comparison script, `compare_rag.py`, that indexes the same
document three ways (fixed-size, structure-aware and title-prefixed chunks)
and runs the same five questions against all three. The title-prefix idea is
simple: stamp each chunk with the heading it came from, so similar sections
embed differently.

```python
def add_title_prefix(chunks):
    prefixed = []
    for chunk in chunks:
        # Extract the title: everything before the first sentence-ending period
        match = re.match(r'(\d{1,2}\.\s*[A-Za-z\- ]+RAG[^.]*)', chunk)
        if match:
            title = match.group(1).strip()
            prefixed.append(f"[Section: {title}] {chunk}")
        else:
            prefixed.append(chunk)
    return prefixed
```

Putting the methods side by side made the trade-off concrete. Better chunking
helps, but on documents where every section discusses the same topic, pure
semantic search has a ceiling. That's why hybrid search (keyword plus
semantic) and re-ranking are at the top of my "next" list.

## Step 3: storing and retrieving with ChromaDB

ChromaDB made this part pleasantly small. I pass the raw chunks and let Chroma
embed them with its built-in default model (all-MiniLM-L6-v2). This kept the
app free of PyTorch at runtime. Since this is a single-user MVP, each upload
replaces the previous document:

```python
    # Clear any previously indexed document (single-user MVP behavior)
    try:
        chroma_client.delete_collection("notes")
    except Exception:
        pass

    collection = chroma_client.create_collection("notes")
    ...
    collection.add(
        documents=chunks,
        ids=[f"chunk_{i}" for i in range(len(chunks))]
    )
```

Retrieval is five lines: embed the question, take the top three chunks, and
join them with clear separators:

```python
    results = collection.query(
        query_texts=[request.question],
        n_results=3
    )
    retrieved_chunks = results["documents"][0]

    context = "\n\n---\n\n".join(retrieved_chunks)
```

## Step 4: a prompt that says "I don't know"

The most important line in a RAG prompt is the one that gives the model
permission to say it doesn't know. Without it, the model fills gaps from its
general knowledge and the answer *sounds* like it came from your document.

```text
You are a helpful assistant that answers questions based ONLY on the provided context.

If the context does not contain enough information to answer the question, say exactly:
"I don't have enough information to answer that based on the available documents."

Do not use general knowledge. Do not treat example questions inside the context as facts.
```

That last sentence came from a real bug. One of my test PDFs contained a sample
dialogue ("User: What is the capital of France?") used as an illustration.
When that chunk was retrieved, the model treated the example as part of the
answer. One explicit instruction fixed it.

I call Groq's `llama-3.1-8b-instant` with `temperature=0`. Retrieval QA should
be repeatable, not creative, and the small model on Groq responds quickly:

```python
        response = groq_client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}],
            temperature=0
        )
```

If Groq fails (bad key, no network, quota), the API returns a readable
message instead of a stack trace.

## The API

FastAPI gives me request/response validation through Pydantic models and
Swagger docs at `/docs` for free:

| Method | Path      | What it does                                  |
| ------ | --------- | --------------------------------------------- |
| POST   | `/upload` | Upload a PDF; returns how many chunks it made |
| POST   | `/chat`   | `{ question }` → `{ answer, sources }`        |
| GET    | `/status` | Whether a document is indexed                 |
| GET    | `/ui`     | The chat page                                 |

## What I'd change next

Building it end to end also showed me exactly where it falls short:

- **No conversation memory.** Each question is answered on its own, so a
  follow-up like "explain that more simply" has nothing to refer to. Sending
  the last few turns along with the question is the next feature.
- **No page numbers in sources.** Chunks carry no metadata, so the app can't
  say "page 12". Storing the page number with each chunk would let the UI cite
  sources properly.
- **No relevance threshold.** The model always gets three chunks, even for an
  unrelated question. Only the prompt stops it from answering. Rejecting
  matches below a similarity cut-off would be more reliable.
- **Single document, single user.** One global collection is fine for a demo,
  but real use needs a collection per session or per user.
- **Blocking uploads.** Parsing and embedding a large PDF happens inside the
  request. A background job would keep the server responsive.

## Takeaways

1. **Chunking is a design decision, not a default.** Sentence-aware windows
   with overlap beat fixed cuts, and adding structure (like section titles)
   matters on repetitive documents.
2. **Ground the model, and let it refuse.** An exact fallback sentence makes
   "I don't know" a first-class answer you can even test for.
3. **Writing it without a framework was worth it.** Now, when I do use a
   framework, I know what each abstraction is hiding.

The code is on [GitHub](https://github.com/VaishnaviPujari04/RAG_Chatbot).
Clone it, add a free Groq key, and point it at your own notes.
