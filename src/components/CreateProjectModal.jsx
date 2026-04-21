import { useState, useEffect } from 'react';
import API from '../api/axios';
import { X } from 'lucide-react';

const CreateProjectModal = ({ isOpen, onClose, onProjectCreated, initialData }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (initialData) {
            setTitle(initialData.title);
            setDescription(initialData.description);
        } else {
            setTitle('');
            setDescription('');
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (initialData?._id) {
                // Edit Mode
                await API.put(`/projects/${initialData._id}`, { title, description });
            } else {
                // Create Mode
                await API.post('/projects', { title, description });
            }
            onProjectCreated();
            onClose();
            setTitle('');
            setDescription('');
        } catch (error) {
            console.error(error);
            alert(initialData?._id ? 'Failed to update project' : 'Failed to create project');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="card-glass p-8 w-full max-w-md relative bg-slate-900 border border-slate-700">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white"
                >
                    <X size={24} />
                </button>

                <h2 className="text-2xl font-bold text-white mb-2">
                    {initialData?._id ? 'Edit Project' : 'Create New Project'}
                </h2>
                <p className="text-slate-400 mb-6 text-sm">
                    {initialData?._id ? 'Update your project details.' : 'Describe your project, and our AI will generate a roadmap for you!'}
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Project Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="input-field"
                            placeholder="e.g., AI Study Buddy"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="input-field h-32 resize-none"
                            placeholder="Describe your idea in detail..."
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full btn-primary py-3 flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <>{initialData?._id ? 'Updating...' : 'Generating Roadmap...'}</>
                        ) : (
                            <>{initialData?._id ? 'Save Changes' : 'Create Project'}</>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateProjectModal;
