import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import './App.css'
import Dashboard from './components/Dashboard'
import Editor from './components/Editor'

function App() {
  

  return (
    <Router>
            <Routes>
                <Route path="/" element={<EditorKeyWrapper />} />

                <Route path="/document/:id" element={<EditorKeyWrapper />} />
             
                <Route path="/dashboard" element={<Dashboard />} />
            </Routes>
        </Router>
  )
}

function EditorKeyWrapper() {
    const location = useLocation();
    return <Editor key={location.pathname} />;
}

export default App
