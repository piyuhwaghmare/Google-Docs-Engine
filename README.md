# Real-Time Collaborative Document Editor 📝

A high-performance, real-time collaborative text editor inspired by Google Docs. This application allows multiple users to edit documents concurrently, backed by a custom **C++ WebAssembly (WASM) Piece Table** engine for highly optimized text manipulation, and **Socket.io** for seamless real-time synchronization.

## Features

* **Real-Time Collaboration:** Multiple users can join and edit the same document simultaneously with live character-by-character updates.
* **WebAssembly Core:** Utilizes a custom C++ Piece Table compiled to WASM (`window.Module.PieceTable`) to handle text insertions and deletions with extreme efficiency.
* **Document Management Dashboard:** View, create, edit, and delete your saved documents.
* **Multiple Export Options:** Download your documents instantly as **PDF** (`jspdf`), **Word (.doc)**, or **Plain Text (.txt)**.
* **Persistent Storage:** Documents and their latest changes are securely saved to a MongoDB database.

## Tech Stack

**Frontend:**
* React.js (with React Router for navigation)
* Socket.io-client (for real-time WebSocket communication)
* jsPDF (for client-side PDF generation)
* WebAssembly (WASM) 

**Backend:**
* Node.js & Express.js
* Socket.io (Server)
* MongoDB & Mongoose (Database & ODM)

## Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) and [MongoDB](https://www.mongodb.com/) installed on your machine.

### 1. Clone the Repository
```bash
git clone [https://github.com/yourusername/your-repo-name.git](https://github.com/yourusername/your-repo-name.git)
cd your-repo-name
