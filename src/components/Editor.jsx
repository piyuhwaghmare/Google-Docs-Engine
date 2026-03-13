import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';

const Editor = () => {
    
    const { id } = useParams();
    const navigate = useNavigate();

    const [text, setText] = useState("");
    const [title, setTitle] = useState("Untitled Document");
    const [docId] = useState(id || crypto.randomUUID());
    const [status, setStatus] = useState("Loading C++ Engine...");

    const [isReady, setIsReady] = useState(false);
    
    const socketRef = useRef(null);
    const engineRef = useRef(null);
    const isRemoteChangeRef = useRef(false);

    useEffect(() => {
        socketRef.current = io('http://localhost:5000');
        socketRef.current.emit('join-document', 'doc-1');

        if (!id) {
        const initNewWasm = () => {
            engineRef.current = new window.Module.PieceTable(""); 
            setText("");
            setIsReady(true);
            setStatus("🟢 New Document Ready");
        };

        if (window.Module?.PieceTable) initNewWasm();
        else {
            const timer = setInterval(() => {
                if (window.Module?.PieceTable) {
                    clearInterval(timer);
                    initNewWasm();
                }
            }, 100);
        }
    }

        socketRef.current.on('load-document', (existingContent) => {
         const initWasm = () => {
            
           if (id && !engineRef.current) {
            engineRef.current = new window.Module.PieceTable(existingContent); 
            setText(existingContent);
            setIsReady(true);
            setStatus(id ? "🟢 Editing Existing Document" : "🟢 New Document Ready");
           }
        };

        if (window.Module && window.Module.PieceTable) {
            initWasm();
        } else {
            const checkInterval = setInterval(() => {
                if (window.Module && window.Module.PieceTable) {
                    clearInterval(checkInterval);
                    initWasm();
                }
            }, 100);
        }
        });

        socketRef.current.on('receive-changes', (operation) => {
            if (!engineRef.current) return;

            isRemoteChangeRef.current = true; 

            const docLen = engineRef.current.getDocumentText().length;
            if (operation.index < 0 || operation.index > docLen) {
                console.warn('Ignoring out-of-bounds remote operation', operation, {docLen});
                return;
            }

            if (operation.type === 'insert') {
                engineRef.current.insert(operation.text, operation.index);
            } else if (operation.type === 'remove') {
                const len = Math.min(operation.length, docLen - operation.index);
                engineRef.current.remove(operation.index, len);
            }

            socketRef.current.on('load-document', (initialData) => {
                 if (window.Module && window.Module.PieceTable) {
                   engineRef.current = new window.Module.PieceTable(initialData);
                   setText(initialData);
                   setIsReady(true);
                   setStatus("🟢 Document Loaded & C++ Ready");
                 }
            });

            setText(engineRef.current.getDocumentText());
        });

        return () => {
            socketRef.current.disconnect();
            
            if (engineRef.current) {
                engineRef.current.delete(); 
            }
        };
    }, [docId, id]);

    const handleSave = async () => {
        setStatus("Saving to MongoDB...");
        try {
            const response = await fetch('http://localhost:5000/api/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: docId,
                    title: title,
                    content: text
                })
            });
            
            if (response.ok) {
                setStatus("Document Saved Permanently!");
                setTimeout(() => setStatus("🟢 Ready"), 3000);
            }
        } catch (err) {
            setStatus("Save Failed");
        }
    };

    const handleTextChange = (e) => {
        
        if (isRemoteChangeRef.current) {
            isRemoteChangeRef.current = false;
            return;
        }

        const newText = e.target.value;
        const currentText = text;
        const cursorPosition = e.target.selectionStart;

        if (newText.length > currentText.length) {
           
            let insertIndex = cursorPosition - 1;
           
            insertIndex = Math.max(0, Math.min(insertIndex, currentText.length));
            const insertedChar = newText[insertIndex];

            if (insertedChar !== undefined) {
                engineRef.current.insert(insertedChar, insertIndex);

                socketRef.current.emit('send-changes', 'doc-1', {
                    type: 'insert',
                    index: insertIndex,
                    text: insertedChar,
                    fullText: engineRef.current.getDocumentText()
                });
            } else {
                console.warn('Unexpected insert char undefined', { newText, currentText, cursorPosition, insertIndex });
            }
        } 
        else if (newText.length < currentText.length) {
            
            let deleteIndex = cursorPosition;
            deleteIndex = Math.max(0, Math.min(deleteIndex, currentText.length - 1));

            engineRef.current.remove(deleteIndex, 1);

            socketRef.current.emit('send-changes', 'doc-1', {
                type: 'remove',
                index: deleteIndex,
                length: 1,
                fullText: engineRef.current.getDocumentText()
            });
        }

        setText(newText);
    };

    setTimeout(() => {
    e.target.selectionStart = e.target.selectionEnd = cursorPosition;
}, 0);

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>

            <button 
                onClick={() => navigate('/dashboard')}
                style={{ position: 'absolute', top: '20px', right: '20px', padding: '10px', borderRadius: '5px' }}
            >
                📁 View Your Documents
            </button>

            <h2>WASM Collaborative Editor</h2>
            <p style={{ color: status.includes('🟢') ? 'green' : 'orange' }}>
                {status}
            </p>
            
            <input 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ fontSize: '24px', fontWeight: 'bold', width: '100%', border: 'none', outline: 'none', marginBottom: '10px' }}
            />
            <p style={{ color: '#666', fontSize: '12px' }}>ID: {docId} | {status}</p>


            <textarea 
                value={text}
                onChange={handleTextChange}
                style={{
                    width: '100%',
                    height: '400px',
                    fontSize: '18px',
                    padding: '10px'
                }}
                disabled={!isReady}
                placeholder="Start typing..."
            />

            <button 
                onClick={handleSave}
                style={{
                    marginTop: '20px',
                    padding: '12px 24px',
                    backgroundColor: '#1a73e8',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '16px',
                    fontWeight: 'bold'
                }}
            >
                Save Document
            </button>
        </div>
  )
}

export default Editor
