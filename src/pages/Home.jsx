import { useEffect, useState } from 'react';
import API from '../api/axios';
import CreateProjectModal from '../components/CreateProjectModal';
import ApplyProjectModal from '../components/ApplyProjectModal';
import ExploreIdeasModal from '../components/ExploreIdeasModal';
import { Plus, Search, Code, Rocket, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Home = () => {
    const [projects, setProjects] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedProjectToApply, setSelectedProjectToApply] = useState(null);
    const [isExploreModalOpen, setIsExploreModalOpen] = useState(false);
    const [prefilledIdea, setPrefilledIdea] = useState(null);
    const user = JSON.parse(localStorage.getItem('user'));

    const handleSelectIdea = (idea) => {
        setPrefilledIdea(idea);
        setIsExploreModalOpen(false);
        setIsModalOpen(true);
    };

    const fetchProjects = async () => {
        try {
            setLoading(true);
            const { data } = await API.get('/projects');
            setProjects(data);
            setError(null);
        } catch (error) {
            console.error('Error fetching projects:', error);
            setError('Failed to load projects. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const filteredProjects = projects.filter(project =>
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <div className="space-y-12">
            {/* Hero Section */}
            <section className="text-center py-12 relative overflow-hidden rounded-3xl bg-indigo-900/20 border border-white/5">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-slate-900/50 pointer-events-none"></div>
                <div className="relative z-10 max-w-2xl mx-auto px-4">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400 mb-6"
                    >
                        Build the Future, Together.
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-slate-300 text-lg mb-8"
                    >
                        Find teammates, generate AI roadmaps, and launch your dream projects.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="flex justify-center gap-4"
                    >
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="btn-primary flex items-center gap-2 px-6 py-3 text-lg"
                        >
                            <Plus size={20} /> Create Project
                        </button>
                        <a href="#projects" className="btn-secondary px-6 py-3 text-lg">
                            Explore Ideas
                        </a>
                    </motion.div>
                </div>
            </section>

            {/* Projects Grid */}
            <section id="projects">
                <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Rocket className="text-indigo-500" />
                        Trending Projects
                    </h2>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
                        <input
                            type="text"
                            placeholder="Search projects..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:ring-1 focus:ring-indigo-500 outline-none w-64 transition-all focus:w-72"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-20 text-slate-500">
                        <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                        Loading projects...
                    </div>
                ) : error ? (
                    <div className="text-center py-20 text-red-400 bg-red-900/10 rounded-xl border border-red-500/20">
                        <p>{error}</p>
                        <button onClick={fetchProjects} className="mt-4 text-sm text-indigo-400 hover:text-indigo-300 underline">
                            Try Again
                        </button>
                    </div>
                ) : filteredProjects.length === 0 ? (
                    <div className="text-center py-20 text-slate-500 bg-slate-800/20 rounded-xl border border-slate-800">
                        <Rocket size={48} className="mx-auto mb-4 text-slate-600" />
                        <p className="text-lg mb-2">No projects found</p>
                        <p className="text-sm">
                            {searchQuery ? `No matches for "${searchQuery}"` : "Be the first to launch a project!"}
                        </p>
                    </div>
                ) : (
                    <motion.div
                        variants={container}
                        initial="hidden"
                        animate="show"
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                        {filteredProjects.map((project) => (
                            <motion.div
                                key={project._id}
                                variants={item}
                                className="card-glass p-6 group hover:border-indigo-500/30 transition-all duration-300"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors">
                                        {project.title}
                                    </h3>
                                    <span className="bg-emerald-500/10 text-emerald-400 text-xs px-2 py-1 rounded-full border border-emerald-500/20">
                                        {project.status}
                                    </span>
                                </div>

                                <p className="text-slate-400 mb-4 line-clamp-2 text-sm">
                                    {project.description}
                                </p>

                                {project.roadmap && (
                                    <div className="mb-4 bg-indigo-900/20 p-3 rounded-lg border border-indigo-500/20">
                                        <h4 className="text-xs font-semibold text-indigo-400 mb-1 flex items-center gap-1">
                                            <Rocket size={12} /> Roadmap Strategy
                                        </h4>
                                        <p className="text-xs text-slate-300 line-clamp-2 italic">
                                            "{project.roadmap}"
                                        </p>
                                    </div>
                                )}

                                <div className="bg-slate-900/50 rounded-lg p-4 mb-4 border border-slate-700/50">
                                    <p className="text-xs text-indigo-300 uppercase font-semibold mb-2 flex items-center gap-1">
                                        <Code size={12} /> AI Roadmap
                                    </p>
                                    <ul className="space-y-1">
                                        {project.tasks?.slice(0, 3).map((task, idx) => (
                                            <li key={idx} className="text-xs text-slate-300 flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                                                <span className="truncate">{task.title}</span>
                                            </li>
                                        ))}
                                        {project.tasks.length > 3 && (
                                            <li className="text-xs text-slate-500 pl-3.5">
                                                + {project.tasks.length - 3} more
                                            </li>
                                        )}
                                    </ul>
                                </div>

                                <div className="flex justify-between items-center pt-4 border-t border-slate-700/50">
                                    <div className="flex items-center gap-2 text-xs text-slate-400">
                                        <div className="w-6 h-6 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold text-[10px]">
                                            {project.creatorId?.name?.charAt(0) || '?'}
                                        </div>
                                        <span className="truncate max-w-[100px]">{project.creatorId?.name || 'Unknown'}</span>
                                    </div>

                                    {user && user._id !== project.creatorId?._id && !project.teamMembers.some(id => id.toString() === user._id) ? (
                                        <button
                                            onClick={() => setSelectedProjectToApply(project)}
                                            className="text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
                                        >
                                            Apply <Users size={14} />
                                        </button>
                                    ) : (
                                        <span className="text-xs text-slate-500 italic">
                                            {project.creatorId._id === user?._id ? "Owner" : "Member"}
                                        </span>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </section>

            <CreateProjectModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setPrefilledIdea(null); // Clear prefilled data when modal closes
                }}
                onProjectCreated={fetchProjects}
                initialData={prefilledIdea}
            />

            <ExploreIdeasModal
                isOpen={isExploreModalOpen}
                onClose={() => setIsExploreModalOpen(false)}
                onSelectIdea={handleSelectIdea}
            />

            <ApplyProjectModal
                isOpen={!!selectedProjectToApply}
                onClose={() => setSelectedProjectToApply(null)}
                projectId={selectedProjectToApply?._id}
                projectTitle={selectedProjectToApply?.title}
            />
        </div>
    );
};

export default Home;
