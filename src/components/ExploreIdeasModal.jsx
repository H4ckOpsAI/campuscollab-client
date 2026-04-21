import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, ArrowRight, Lightbulb } from 'lucide-react';
import API from '../api/axios';
import { toast } from 'react-hot-toast';

const ExploreIdeasModal = ({ isOpen, onClose, onSelectIdea }) => {
    const [topic, setTopic] = useState('');
    const [ideas, setIdeas] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleGenerate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await API.post('/projects/generate-ideas', { topic });
            setIdeas(data);
        } catch (error) {
            console.error(error);
            toast.error('Failed to generate ideas');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="card-glass p-8 w-full max-w-2xl relative bg-slate-900 border border-slate-700 max-h-[90vh] overflow-y-auto custom-scrollbar"
                >
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-slate-400 hover:text-white"
                    >
                        <X size={24} />
                    </button>

                    <div className="text-center mb-8">
                        <div className="w-12 h-12 bg-indigo-500/20 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-400">
                            <Sparkles size={24} />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Explore Project Ideas</h2>
                        <p className="text-slate-400 text-sm">
                            Stuck? Let AI generate innovative project concepts for you.
                        </p>
                    </div>

                    <form onSubmit={handleGenerate} className="flex gap-2 mb-8">
                        <input
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            className="input-field flex-1"
                            placeholder="Enter a topic (e.g., Web3, Sustainability, EdTech)..."
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary flex items-center gap-2 whitespace-nowrap"
                        >
                            {loading ? 'Thinking...' : 'Generate'} <Sparkles size={16} />
                        </button>
                    </form>

                    <div className="space-y-4">
                        {ideas.length > 0 ? (
                            ideas.map((idea, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 hover:border-indigo-500/50 transition-colors group"
                                >
                                    <h3 className="font-bold text-lg text-white mb-2 flex items-center gap-2">
                                        <Lightbulb size={18} className="text-yellow-500" />
                                        {idea.title}
                                    </h3>
                                    <p className="text-slate-400 text-sm mb-4">{idea.description}</p>
                                    <button
                                        onClick={() => onSelectIdea(idea)}
                                        className="text-sm font-medium text-indigo-400 hover:text-indigo-300 flex items-center gap-1 group-hover:underline"
                                    >
                                        Use this Idea <ArrowRight size={14} />
                                    </button>
                                </motion.div>
                            ))
                        ) : (
                            !loading && (
                                <div className="text-center text-slate-600 py-8">
                                    <p>Enter a topic above to get started.</p>
                                </div>
                            )
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default ExploreIdeasModal;
