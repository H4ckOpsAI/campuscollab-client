import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import KanbanBoard from '../components/KanbanBoard';
import ProjectChat from '../components/ProjectChat';
import { ArrowLeft, Users, CheckCircle, Clock } from 'lucide-react';

const Workspace = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchWorkspace = async () => {
            try {
                const { data } = await API.get(`/projects/${id}/workspace`);
                setProject(data);
            } catch (err) {
                console.error(err);
                setError(err.response?.data?.message || 'Failed to load workspace');
                if (err.response?.status === 403) {
                    navigate('/');
                }
            } finally {
                setLoading(false);
            }
        };
        fetchWorkspace();
    }, [id, navigate]);

    if (loading) return <div className="text-center text-white py-20">Loading workspace...</div>;
    if (error) return <div className="text-center text-red-400 py-20">Error: {error}</div>;
    if (!project) return null;

    const completedTasks = project.tasks.filter(t => t.status === 'Done').length;
    const progress = Math.round((completedTasks / project.tasks.length) * 100) || 0;

    const user = JSON.parse(localStorage.getItem('user'));

    const handleRemoveMember = async (memberId) => {
        if (!window.confirm('Remove this member from the team?')) return;
        try {
            await API.delete(`/projects/${id}/members/${memberId}`);
            // Optimistic update or refetch
            setProject(prev => ({
                ...prev,
                teamMembers: prev.teamMembers.filter(m => m._id !== memberId)
            }));
        } catch (error) {
            console.error(error);
            alert('Failed to remove member');
        }
    };

    return (
        <div className="h-[calc(100vh-100px)] flex flex-col gap-6">
            {/* Header */}
            <header className="card-glass p-6 flex justify-between items-center bg-slate-800/80">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => navigate('/my-projects')}
                        className="text-slate-400 hover:text-white transition-colors p-2 hover:bg-slate-700 rounded-full"
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                            {project.title}
                            <span className="text-xs border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 px-3 py-1 rounded-full">
                                {project.status}
                            </span>
                        </h1>
                        <div className="flex items-center gap-4 text-sm text-slate-400 mt-1">
                            <span className="flex items-center gap-1"><Clock size={14} /> 4-Week Roadmap</span>
                            <span className="flex items-center gap-1"><Users size={14} /> {project.teamMembers.length + 1} Members</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="text-right">
                        <p className="text-sm text-slate-400 mb-1">Project Progress</p>
                        <div className="w-48 h-2 bg-slate-700 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                                style={{ width: `${progress}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
            </header>

            <div className="flex-1 flex gap-6 min-h-0 overflow-hidden">
                {/* Main Board */}
                <div className="flex-1 flex flex-col min-h-0 bg-slate-900/20 border border-slate-800 rounded-2xl p-6">
                    <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                        <CheckCircle className="text-emerald-500" size={20} /> Task Board
                    </h2>
                    <div className="flex-1 overflow-x-auto overflow-y-hidden">
                        <KanbanBoard project={project} setProject={setProject} />
                    </div>
                </div>

                {/* Sidebar (Team Info) */}
                <div className="w-80 card-glass p-6 h-fit shrink-0">
                    <h3 className="font-bold text-slate-200 mb-6 flex items-center gap-2">
                        <Users size={18} className="text-indigo-400" /> Team Members
                    </h3>

                    <div className="space-y-6">
                        <div>
                            <p className="text-xs text-indigo-400 uppercase font-bold tracking-wider mb-3">Project Lead</p>
                            <div className="flex items-center gap-3 p-3 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg">
                                    {project.creatorId.name.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-medium text-white text-sm">{project.creatorId.name}</p>
                                    <p className="text-xs text-indigo-300">Owner</p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-3">Contributors</p>
                            {project.teamMembers.length === 0 ? (
                                <p className="text-sm text-slate-500 italic p-2">Waiting for applications...</p>
                            ) : (
                                <div className="space-y-3">
                                    {project.teamMembers.map(member => (
                                        <div key={member._id} className="flex justify-between items-center bg-slate-800/50 p-2 rounded-lg group">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 font-bold border border-slate-600">
                                                    {member.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-sm text-slate-300">{member.name}</p>
                                                    <p className="text-xs text-slate-500">Developer</p>
                                                </div>
                                            </div>

                                            {user && user._id === project.creatorId._id && (
                                                <button
                                                    onClick={() => handleRemoveMember(member._id)}
                                                    className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-1"
                                                    title="Remove Member"
                                                >
                                                    <Users size={14} className="stroke-2" />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <ProjectChat projectId={id} />
        </div>
    );
};

export default Workspace;
