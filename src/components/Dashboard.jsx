import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { jsPDF } from "jspdf";

const Dashboard = () => {

   const navigate = useNavigate();
   const [docs, setDocs] = useState([]);

   useEffect(() => {
        fetch('http://localhost:5000/api/documents')
            .then(res => res.json())
            .then(data => setDocs(data));
    }, []);

    const downloadFile = (doc, format) => {
    const title = doc.title || "Untitled";
    const content = doc.data || "";

    if (format === 'pdf') {
        const docPdf = new jsPDF();
            
            docPdf.setFont("helvetica", "bold");
            docPdf.setFontSize(18);
            docPdf.text(title, 10, 20);
            
            docPdf.setFont("helvetica", "normal");
            docPdf.setFontSize(12);
            
            const splitContent = docPdf.splitTextToSize(content, 180);
            docPdf.text(splitContent, 10, 30);
            
            docPdf.save(`${title}.pdf`);
    } 
    else if (format === 'word') {
        
        const blob = new Blob([content], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${title}.doc`;
        link.click();
    } 
    else {
        
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${title}.txt`;
        link.click();
    }
};

    const deleteDocument = (id) => {
        if (window.confirm("Are you sure you want to delete this document?")) {
            fetch('http://localhost:5000/api/delete', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            })
            .then(res => res.json())
            .then(() => setDocs(docs.filter(doc => doc._id !== id)));
        }
    }

  return (
    <div style={{ padding: '40px', backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1>Your Documents</h1>
                <button onClick={() => navigate('/')} style={btnStyle}>+ New Document</button>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px', marginTop: '30px' }}>
                {docs.map(doc => (
                    <div key={doc._id} style={cardStyle}>
                        
                        <h3>{doc.title || "Untitled"}</h3>
                        <p style={{ fontSize: '12px', color: '#666' }}>ID: {doc._id.substring(0,8)}</p>
                        <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                            <button onClick={() => navigate(`/document/${doc._id}`)} style={editBtn}>Edit</button>
                            <button onClick={() => deleteDocument(doc._id)} style={deleteBtn}>Delete</button>

                            <select 
                                onChange={(e) => downloadFile(doc, e.target.value)} 
                                style={{ padding: '5px', borderRadius: '4px', cursor: 'pointer' }}
                                defaultValue=""
                            >
                               <option value="" disabled>Download as...</option>
                               <option value="txt">Text (.txt)</option>
                               <option value="pdf">PDF (.pdf)</option>
                               <option value="word">Word (.doc)</option>
                            </select>
                        </div>
                    </div>
                ))}
            </div>
        </div>
  )
}

const btnStyle = { 
    padding: '10px 20px', 
    backgroundColor: '#1a73e8', 
    color: 'white', 
    border: 'none', 
    borderRadius: '5px', 
    cursor: 'pointer' 
};

const cardStyle = { 
    padding: '20px', 
    backgroundColor: 'white', 
    borderRadius: '8px', 
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)' 
};

const editBtn = { 
    flex: 1, 
    padding: '8px', 
    backgroundColor: '#34a853', 
    color: 'white', 
    border: 'none', 
    borderRadius: '4px', 
    cursor: 'pointer' 
};

const deleteBtn = { 
    flex: 1, 
    padding: '8px', 
    backgroundColor: '#ea4335', 
    color: 'white', 
    border: 'none', 
    borderRadius: '4px', 
    cursor: 'pointer' 
};

export default Dashboard
