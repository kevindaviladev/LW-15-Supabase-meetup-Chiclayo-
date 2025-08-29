'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';

interface Note {
  id: string;
  name: string;
  is_completed: boolean;
  created_at: string;
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [noteForm, setNoteForm] = useState({ name: '', is_completed: false });
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  // Fetch notes
  const fetchNotes = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setNotes(data || []);
      setFilteredNotes(data || []);
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setLoading(false);
    }
  };

  // Search functionality
  useEffect(() => {
    const filtered = notes.filter(note =>
      note.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredNotes(filtered);
  }, [searchTerm, notes]);

  // Generate consistent rotation for each note
  const getRotation = (noteId: string) => {
    const hash = noteId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    return (hash % 4) - 2; // Random between -2 and 2
  };

  // Create or update note
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingNote) {
        // Update existing note
        const { error } = await supabase
          .from('notes')
          .update({ name: noteForm.name, is_completed: noteForm.is_completed })
          .eq('id', editingNote.id);

        if (error) throw error;
      } else {
        // Create new note
        const { error } = await supabase
          .from('notes')
          .insert([{ name: noteForm.name, is_completed: noteForm.is_completed }]);

        if (error) throw error;
      }

      await fetchNotes();
      handleCloseModal();
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };

  // Delete note
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
      const { error } = await supabase
        .from('notes')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await fetchNotes();
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  // Toggle completion
  const toggleCompletion = async (note: Note) => {
    try {
      const { error } = await supabase
        .from('notes')
        .update({ is_completed: !note.is_completed })
        .eq('id', note.id);

      if (error) throw error;
      await fetchNotes();
    } catch (error) {
      console.error('Error updating note:', error);
    }
  };

  // Modal handlers
  const handleOpenModal = (note?: Note) => {
    if (note) {
      setEditingNote(note);
      setNoteForm({ name: note.name, is_completed: note.is_completed });
    } else {
      setEditingNote(null);
      setNoteForm({ name: '', is_completed: false });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingNote(null);
    setNoteForm({ name: '', is_completed: false });
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Notes</h1>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          Add Note
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search notes..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
        <svg
          className="absolute left-3 top-3.5 w-5 h-5 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>

      {/* Notes Grid */}
      {loading ? (
        <div className="text-center py-8">
          <div className="text-gray-500 dark:text-gray-400">Loading notes...</div>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-gray-500 dark:text-gray-400">
            {searchTerm ? 'No notes found matching your search.' : 'No notes yet. Create your first note!'}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredNotes.map((note) => (
            <div
              key={note.id}
              className={`p-4 rounded-lg shadow-md transform rotate-1 hover:rotate-0 transition-transform duration-200 ${
                note.is_completed
                  ? 'bg-green-100 dark:bg-green-900 border-l-4 border-green-500'
                  : 'bg-yellow-100 dark:bg-yellow-900 border-l-4 border-yellow-500'
              }`}
              style={{
                transform: `rotate(${getRotation(note.id)}deg)`,
                minHeight: '120px'
              }}
            >
              <div className="flex flex-col h-full">
                <div className="flex-1 mb-3">
                  <p className={`text-gray-800 dark:text-gray-200 break-words ${
                    note.is_completed ? 'line-through opacity-75' : ''
                  }`}>
                    {note.name}
                  </p>
                </div>
                
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => toggleCompletion(note)}
                    className={`text-sm px-2 py-1 rounded ${
                      note.is_completed
                        ? 'bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {note.is_completed ? '✓ Done' : '○ Todo'}
                  </button>
                  
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleOpenModal(note)}
                      className="text-blue-600 hover:text-blue-700 p-1"
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(note.id)}
                      className="text-red-600 hover:text-red-700 p-1"
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              {editingNote ? 'Edit Note' : 'Add New Note'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <textarea
                  value={noteForm.name}
                  onChange={(e) => setNoteForm({ ...noteForm, name: e.target.value })}
                  placeholder="Enter your note..."
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                  rows={4}
                  required
                />
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="completed"
                  checked={noteForm.is_completed}
                  onChange={(e) => setNoteForm({ ...noteForm, is_completed: e.target.checked })}
                  className="mr-2"
                />
                <label htmlFor="completed" className="text-gray-700 dark:text-gray-300">
                  Mark as completed
                </label>
              </div>
              
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  {editingNote ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
