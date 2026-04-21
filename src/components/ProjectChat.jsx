import { useState, useEffect, useRef } from 'react';
import API from '../api/axios';
import { MessageSquare, Send, X, Minimize2, Maximize2 } from 'lucide-react';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

const ProjectChat = ({ projectId }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const user = JSON.parse(localStorage.getItem('user'));

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const fetchMessages = async () => {
        try {
            const res = await API.get(`/projects/${projectId}/messages`);
            setMessages(res.data);
        } catch (error) {
            console.error("Failed to load messages", error);
        }
    };

    useEffect(() => {
        if (isOpen) {
            fetchMessages();
            const interval = setInterval(fetchMessages, 5000); // Poll every 5s
            return () => clearInterval(interval);
        }
    }, [isOpen, projectId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const tempMessage = {
            _id: Date.now(),
            text: newMessage,
            sender: { _id: user._id, name: user.name },
            createdAt: new Date().toISOString(),
            pending: true
        };

        // Optimistic update
        setMessages(prev => [...prev, tempMessage]);
        setNewMessage('');

        try {
            await API.post(`/projects/${projectId}/messages`, { text: newMessage });
            fetchMessages(); // Sync real data
        } catch (error) {
            console.error("Failed to send message", error);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-80 md:w-96 h-[500px] flex flex-col overflow-hidden mb-4"
                    >
                        {/* Header */}
                        <div className="p-4 bg-slate-800 border-b border-slate-700 flex justify-between items-center">
                            <h3 className="font-bold text-white flex items-center gap-2">
                                <MessageSquare size={18} className="text-indigo-400" /> Team Chat
                            </h3>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-slate-400 hover:text-white transition-colors"
                            >
                                <Minimize2 size={18} />
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-900/50">
                            {messages.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-slate-500 text-sm">
                                    <MessageSquare size={32} className="mb-2 opacity-50" />
                                    <p>No messages yet.</p>
                                    <p>Start the conversation!</p>
                                </div>
                            ) : (
                                messages.map((msg, idx) => {
                                    const isMe = msg.sender._id === user._id;
                                    const showHeader = idx === 0 || messages[idx - 1].sender._id !== msg.sender._id;

                                    return (
                                        <div key={msg._id || idx} className={clsx("flex flex-col", isMe ? "items-end" : "items-start")}>
                                            {showHeader && !isMe && (
                                                <span className="text-xs text-slate-400 mb-1 ml-1">{msg.sender.name}</span>
                                            )}
                                            <div className={clsx(
                                                "max-w-[85%] px-4 py-2 rounded-2xl text-sm relative",
                                                isMe
                                                    ? "bg-indigo-600 text-white rounded-br-none"
                                                    : "bg-slate-700 text-slate-200 rounded-bl-none"
                                            )}>
                                                {msg.text}
                                                <span className="text-[10px] opacity-50 block text-right mt-1">
                                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    {msg.pending && " • sending..."}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <form onSubmit={handleSendMessage} className="p-3 bg-slate-800 border-t border-slate-700 flex gap-2">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Type a message..."
                                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
                            />
                            <button
                                type="submit"
                                disabled={!newMessage.trim()}
                                className="bg-indigo-600 hover:bg-indigo-500 text-white p-2 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Send size={18} />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {!isOpen && (
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsOpen(true)}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white p-4 rounded-full shadow-lg shadow-indigo-500/30 transition-colors flex items-center justify-center relative group"
                >
                    <MessageSquare size={24} />
                    <span className="absolute right-full mr-3 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                        Team Chat
                    </span>
                </motion.button>
            )}
        </div>
    );
};

export default ProjectChat;
