import API from '../api/axios';
import { toast } from 'react-hot-toast';
import clsx from 'clsx';
import { motion } from 'framer-motion';

const KanbanBoard = ({ project, setProject }) => {
    const tasks = project.tasks || [];

    const handleDragStart = (e, taskId) => {
        e.dataTransfer.setData("taskId", taskId);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = async (e, newStatus) => {
        const taskId = e.dataTransfer.getData("taskId");

        const updatedTasks = tasks.map(task =>
            task._id === taskId ? { ...task, status: newStatus } : task
        );
        const updatedProject = { ...project, tasks: updatedTasks };
        setProject(updatedProject);

        try {
            await API.put(`/projects/${project._id}/tasks/${taskId}`, { status: newStatus });
            toast.success('Task status updated');
        } catch (error) {
            console.error("Failed to update task", error);
            toast.error('Failed to sync changes');
        }
    };

    const Column = ({ title, status, colorClass, bgClass }) => (
        <div
            className={clsx(
                "flex-1 rounded-xl p-4 min-w-[300px] border border-slate-700/50 flex flex-col",
                bgClass
            )}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, status)}
        >
            <h3 className={clsx("font-bold mb-4 text-sm uppercase tracking-wide flex justify-between", colorClass)}>
                {title}
                <span className="bg-slate-800 text-slate-400 px-2 rounded text-xs py-0.5">
                    {tasks.filter(t => t.status === status).length}
                </span>
            </h3>

            <div className="space-y-3 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                {tasks.filter(t => t.status === status).map(task => (
                    <motion.div
                        layoutId={task._id}
                        key={task._id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task._id)}
                        className="bg-slate-800 p-4 rounded-lg shadow-sm border border-slate-700 cursor-move hover:border-indigo-500/50 hover:shadow-lg transition-all group"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <p className="text-sm font-medium text-slate-200 group-hover:text-white transition-colors mb-2">{task.title}</p>

                        {task.status === 'Done' && task.completedBy && (
                            <div className="flex items-center gap-2 pt-2 border-t border-slate-700/50 mt-2">
                                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold border border-emerald-500/30">
                                    {task.completedBy.name?.charAt(0) || '?'}
                                </div>
                                <span className="text-[10px] text-slate-400">
                                    Completed by {task.completedBy.name?.split(' ')[0]}
                                </span>
                            </div>
                        )}
                    </motion.div>
                ))}

                {tasks.filter(t => t.status === status).length === 0 && (
                    <div className="h-full flex items-center justify-center border-2 border-dashed border-slate-700/50 rounded-lg">
                        <p className="text-slate-600 text-xs italic">Drop tasks here</p>
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="flex flex-col md:flex-row gap-6 h-full">
            <Column
                title="To Do"
                status="Pending"
                colorClass="text-yellow-500"
                bgClass="bg-yellow-500/5"
            />
            <Column
                title="Completed"
                status="Done"
                colorClass="text-emerald-500"
                bgClass="bg-emerald-500/5"
            />
        </div>
    );
};

export default KanbanBoard;
