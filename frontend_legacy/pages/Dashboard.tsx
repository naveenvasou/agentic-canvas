import React from 'react';
import { generateAgentResponse } from '../services/geminiService';

const Dashboard = () => {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

    return (
        <div className="p-8 max-w-5xl mx-auto">
            <header className="mb-12">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">{greeting}, Naveen.</h1>
                <p className="text-gray-500">Ready to organize your thoughts?</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Quick Actions / Recent */}
                <div className="group relative bg-white/40 backdrop-blur-sm border border-white/40 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative">
                        <h3 className="font-semibold text-gray-800 mb-1">Q4 Roadmap</h3>
                        <p className="text-sm text-gray-500">Edited 2 hours ago</p>
                    </div>
                </div>

                <div className="group relative bg-white/40 backdrop-blur-sm border border-white/40 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative">
                        <h3 className="font-semibold text-gray-800 mb-1">Agentic Design</h3>
                        <p className="text-sm text-gray-500">Edited yesterday</p>
                    </div>
                </div>

                <div className="group relative bg-white/30 backdrop-blur-md border border-dashed border-gray-300 rounded-2xl p-6 flex items-center justify-center cursor-pointer hover:bg-white/50 transition-all">
                    <span className="text-gray-500 font-medium">+ Create New</span>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
