import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate, NavLink } from 'react-router-dom';
import apiClient from './api/axiosConfig';
import LoginForm from './components/LoginForm.jsx';
import SignUpForm from './components/SignUpForm.jsx';
import './App.css';

function App() {
    const [token, setToken] = useState(localStorage.getItem('jwt-token'));
    const isLoggedIn = !!token;

    const handleLogin = (newToken) => {
        localStorage.setItem('jwt-token', newToken);
        setToken(newToken);
    };

    const handleLogout = () => {
        localStorage.removeItem('jwt-token');
        setToken(null);
    };

    return (
        <Router>
            <div className="App">
                <nav>
                    <h1>Notes App</h1>
                    <div className="nav-links">
                        {isLoggedIn ? (
                            <button onClick={handleLogout} className="logout-button">Logout</button>
                        ) : (
                            <>
                                <NavLink to="/login">Login</NavLink>
                                <NavLink to="/signup">Sign Up</NavLink>
                            </>
                        )}
                    </div>
                </nav>
                <main>
                    <Routes>
                        <Route path="/login" element={!isLoggedIn ? <LoginForm onLogin={handleLogin} /> : <Navigate to="/" />} />
                        <Route path="/signup" element={!isLoggedIn ? <SignUpForm /> : <Navigate to="/" />} />
                        <Route path="/" element={isLoggedIn ? <NotesDashboard /> : <Navigate to="/login" />} />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

function NotesDashboard() {
    const [notes, setNotes] = useState([]);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [editingNote, setEditingNote] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchNotes();
    }, []);

    const fetchNotes = async () => {
        try {
            const response = await apiClient.get('/notes');
            setNotes(response.data);
        } catch (error) {
            console.error('Failed to fetch notes:', error);
        }
    };

    const handleSaveNote = async (e) => {
        e.preventDefault();
        const notePayload = {
            title,
            content,
            id: editingNote ? editingNote.id : undefined,
            version: editingNote ? editingNote.version : undefined
        };

        try {
            if (editingNote) {
                await apiClient.put(`/notes/${editingNote.id}`, notePayload);
            } else {
                await apiClient.post('/notes', notePayload);
            }
            resetForm();
            fetchNotes();
        } catch (err) {
            if (err.response && err.response.status === 409) {
                setError("Conflict: This note was updated by someone else. Please refresh and try again.");
            } else {
                setError("Failed to save the note.");
            }
            console.error('Save note error:', err);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this note?')) {
            try {
                await apiClient.delete(`/notes/${id}`);
                fetchNotes();
            } catch (error) {
                console.error('Failed to delete note:', error);
            }
        }
    };

    const startEditing = (note) => {
        setEditingNote(note);
        setTitle(note.title);
        setContent(note.content);
        setError('');
    };

    const resetForm = () => {
        setTitle('');
        setContent('');
        setEditingNote(null);
        setError('');
    };

    return (
        <div className="notes-dashboard">
            <form onSubmit={handleSaveNote} className="note-form">
                <h3>{editingNote ? 'Edit Note' : 'Create New Note'}</h3>
                {error && <p className="error">{error}</p>}
                <input
                    type="text"
                    placeholder="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />
                <textarea
                    placeholder="Content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                />
                <div className="form-buttons">
                    <button type="submit">{editingNote ? 'Update' : 'Save'}</button>
                    {editingNote && <button type="button" onClick={resetForm}>Cancel</button>}
                </div>
            </form>
            <div className="notes-list">
                <h2>Your Notes</h2>
                {notes.length === 0 ? <p>No notes yet. Create one!</p> :
                    notes.map(note => (
                        <div key={note.id} className="note-item">
                            <h4>{note.title}</h4>
                            <p>{note.content}</p>
                            <div className="note-actions">
                                <button onClick={() => startEditing(note)}>Edit</button>
                                <button onClick={() => handleDelete(note.id)}>Delete</button>
                            </div>
                        </div>
                    ))
                }
            </div>
        </div>
    );
}

export default App;