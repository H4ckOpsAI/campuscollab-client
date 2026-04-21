import { useEffect, useState } from 'react';
import API from '../api/axios';
import { useNavigate } from 'react-router-dom';
import ManageApplicationsModal from '../components/ManageApplicationsModal';
import CreateProjectModal from '../components/CreateProjectModal';
import { motion } from 'framer-motion';
import { Layers, Users, ArrowRight, FolderOpen, Edit, Trash2 } from 'lucide-react';
import clsx from 'clsx';
import { toast } from 'react-hot-toast';

const MyProjects = () => {
    const [data, setData] = useState({ created: [], joined: [] });
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('created');
    const [selectedProject, setSelectedProject] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [projectToEdit, setProjectToEdit] = useState(null);
    const navigate = useNavigate();

    const fetchData = async () => {
        try {
            const res = await API.get('/projects/my-projects');
            setData(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDeleteProject = async (projectId) => {
        if (!window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) return;

        try {
            await API.delete(`/projects/${projectId}`);
            toast.success('Project deleted successfully');
            fetchData(); // Refresh list
        } catch (error) {
            console.error(error);
            toast.error('Failed to delete project');
        }
    };

    const handleEditProject = (project) => {
        setProjectToEdit(project);
        setIsEditModalOpen(true);
    };

    const TabButton = ({ value, label, icon: Icon }) => (
        <button
            onClick={() => setActiveTab(value)}
            className={clsx(
                "flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all",
                activeTab === value
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
            )}
        >
            <Icon size={18} />
            {label}
            <span className={clsx(
                "ml-2 text-xs py-0.5 px-2 rounded-full",
                activeTab === value ? "bg-white/20" : "bg-slate-800"
            )}>
                {data[value]?.length || 0}
            </span>
        </button>
    );

    const ProjectCard = ({ project, isCreated }) => (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card-glass p-6 group hover:border-indigo-500/30 transition-all relative"
        >
            {isCreated && (
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={() => handleEditProject(project)}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-colors"
                        title="Edit Project"
                    >
                        <Edit size={16} />
                    </button>
                    <button
                        onClick={() => handleDeleteProject(project._id)}
                        className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Delete Project"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            )}

            <div className="flex justify-between items-start mb-4 pr-16">
                <h3 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors truncate">
                    {project.title}
                </h3>
                <span className={clsx(
                    "text-xs px-2 py-1 rounded-full border shrink-0",
                    project.status === 'Open' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                        project.status === 'In Progress' ? "bg-blue-500/10 text-blue-400 border-blue-500/20" :
                            "bg-slate-500/10 text-slate-400 border-slate-500/20"
                )}>
                    {project.status}
                </span>
            </div>

            <p className="text-slate-400 text-sm mb-6 line-clamp-2">
                {isCreated ? "Manage your team and project application." : `Project led by ${project.creatorId.name}`}
            </p>

            <div className="flex justify-end gap-3 border-t border-slate-700/50 pt-4">
                <button
                    onClick={() => navigate(`/workspace/${project._id}`)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm bg-slate-800 hover:bg-slate-700 text-white transition-colors"
                >
                    Workspace <ArrowRight size={14} />
                </button>

                {isCreated && (
                    <button
                        onClick={() => setSelectedProject(project)}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-500/20 transition-all font-medium"
                    >
                        View Applications <Users size={16} />
                    </button>
                )}
            </div>
        </motion.div>
    );

    if (loading) return (
        <div className="flex justify-center items-center py-20">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto space-y-8 min-h-[60vh]">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <h1 className="text-3xl font-bold text-white">My Dashboard</h1>
                <div className="flex bg-slate-900/50 p-1 rounded-xl border border-slate-800">
                    <TabButton value="created" label="Driven by Me" icon={Layers} />
                    <TabButton value="joined" label="Joined Teams" icon={Users} />
                </div>
            </div>

            <div className="min-h-[400px]">
                {activeTab === 'created' ? (
                    data.created.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {data.created.map(p => <ProjectCard key={p._id} project={p} isCreated={true} />)}
                        </div>
                    ) : (
                        <EmptyState
                            message="You haven't launched any projects yet."
                            action={() => navigate('/')}
                            buttonText="Create Your First Project"
                        />
                    )
                ) : (
                    data.joined.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {data.joined.map(p => <ProjectCard key={p._id} project={p} isCreated={false} />)}
                        </div>
                    ) : (
                        <EmptyState
                            message="You haven't joined any teams yet."
                            action={() => navigate('/')}
                            buttonText="Browse Open Projects"
                        />
                    )
                )}
            </div>

            <ManageApplicationsModal
                isOpen={!!selectedProject}
                onClose={() => setSelectedProject(null)}
                projectId={selectedProject?._id}
                projectTitle={selectedProject?.title}
            />

            <CreateProjectModal
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setProjectToEdit(null);
                }}
                onProjectCreated={fetchData}
                initialData={projectToEdit}
            />
        </div>
    );
};

const EmptyState = ({ message, action, buttonText }) => (
    <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/30">
        <FolderOpen size={48} className="text-slate-600 mb-4" />
        <p className="text-slate-400 mb-4 text-lg">{message}</p>
        <button onClick={action} className="btn-primary">
            {buttonText}
        </button>
    </div>
);

export default MyProjects;
