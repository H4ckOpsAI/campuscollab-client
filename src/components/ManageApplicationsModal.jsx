import { useEffect, useState } from 'react';
import API from '../api/axios';
import { X, Check } from 'lucide-react';

const ManageApplicationsModal = ({ isOpen, onClose, projectId, projectTitle }) => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && projectId) {
            fetchApplications();
        }
    }, [isOpen, projectId]);

    const fetchApplications = async () => {
        setLoading(true);
        try {
            const { data } = await API.get(`/projects/${projectId}/applications`);
            setApplications(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAccept = async (appId) => {
        try {
            await API.put(`/projects/${projectId}/accept/${appId}`);
            alert('Application accepted and member added!');
            fetchApplications(); // Refresh list
        } catch (error) {
            alert('Failed to accept application');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-6 rounded-lg w-full max-w-2xl relative max-h-[80vh] overflow-y-auto">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">
                    <X size={24} />
                </button>
                <h2 className="text-2xl font-bold mb-6">Manage Applications for "{projectTitle}"</h2>

                {loading ? (
                    <p>Loading applications...</p>
                ) : applications.length === 0 ? (
                    <p className="text-gray-500">No pending applications.</p>
                ) : (
                    <div className="space-y-4">
                        {applications.map((app) => (
                            <div key={app._id} className="border p-4 rounded bg-gray-50 flex justify-between items-start">
                                <div>
                                    <p className="font-bold text-lg">{app.applicantId.name}</p>
                                    <p className="text-sm text-gray-500 mb-2">{app.applicantId.email} • {app.applicantId.githubLink}</p>
                                    <p className="text-gray-700 bg-white p-2 rounded border text-sm">{app.note}</p>
                                    <div className="mt-2 flex gap-2">
                                        {app.applicantId.skills.map((skill, i) => (
                                            <span key={i} className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">{skill}</span>
                                        ))}
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleAccept(app._id)}
                                    className="bg-green-600 text-white p-2 rounded hover:bg-green-700 flex items-center gap-1"
                                >
                                    <Check size={16} /> Accept
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageApplicationsModal;
