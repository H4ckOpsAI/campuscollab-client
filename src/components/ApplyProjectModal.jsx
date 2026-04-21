import { useState } from 'react';
import API from '../api/axios';
import { X } from 'lucide-react';

const ApplyProjectModal = ({ isOpen, onClose, projectId, projectTitle }) => {
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await API.post(`/projects/${projectId}/apply`, { note });
            alert('Application sent successfully!');
            onClose();
            setNote('');
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || 'Failed to apply');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
            <div className="card-glass p-8 w-full max-w-md relative bg-slate-900 border border-slate-700">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white"
                >
                    <X size={24} />
                </button>
                <h2 className="text-2xl font-bold text-white mb-2">Apply to {projectTitle}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Why are you a good fit?</label>
                        <textarea
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            className="input-field h-32 resize-none"
                            placeholder="Mention your skills, GitHub link, etc..."
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full btn-primary py-3 flex items-center justify-center gap-2"
                    >
                        {loading ? 'Sending...' : 'Send Application'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ApplyProjectModal;
