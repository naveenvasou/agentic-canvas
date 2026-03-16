import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    Search,
    Inbox,
    ChevronDown,
    Layers,
    Users,
    Folder,
    PanelLeftClose,
    PanelLeftOpen,
    Plus
} from 'lucide-react';
import { workspaceService } from '../../services/api';

interface WorkspaceInfo {
    id: string;
    title: string;
}

const Sidebar = () => {
    const [workspaces, setWorkspaces] = useState<WorkspaceInfo[]>([]);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const navigate = useNavigate();

    // Mock shared items for now as they are not in the backend yet
    const shared = [
        { id: 'eng', title: 'Engineering', icon: Users },
        { id: 'assets', title: 'Assets', icon: Folder },
    ];

    useEffect(() => {
        loadWorkspaces();
    }, []);

    const loadWorkspaces = async () => {
        try {
            const data = await workspaceService.getAll();
            setWorkspaces(data);
        } catch (err) {
            console.warn("Could not load workspaces:", err);
        }
    };

    const handleCreateWorkspace = async () => {
        try {
            const newWorkspace = await workspaceService.create("Untitled Workspace");
            setWorkspaces(prev => [newWorkspace, ...prev]);
            navigate(`/workspace/${newWorkspace.id}`);
            // If collapsed, maybe expand? Or keep it collapsed. keeping it as is.
        } catch (err) {
            console.error("Failed to create workspace:", err);
        }
    };

    return (
        <aside
            className={`${isCollapsed ? 'w-[72px]' : 'w-64'} h-screen bg-[#F7F7F5] border-r border-gray-200 flex flex-col pt-4 pb-4 transition-all duration-300 ease-in-out relative z-50`}
        >
            {/* Header / Org Switcher */}
            <div className={`px-4 mb-6 transition-all duration-300 ${isCollapsed ? 'px-2' : ''}`}>
                <button
                    className={`flex items-center gap-2 hover:bg-gray-200/50 p-1.5 rounded-lg transition-all duration-200 group ${isCollapsed ? 'justify-center w-full' : '-ml-1.5 w-full text-left'
                        }`}
                    title={isCollapsed ? "Switch Organization" : ""}
                >
                    <div className="w-8 h-8 rounded-lg bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold shrink-0 transition-transform duration-300">
                        A
                    </div>

                    <div className={`flex-1 min-w-0 overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0 ml-0' : 'w-auto opacity-100'}`}>
                        <div className="flex items-center justify-between">
                            <span className="font-semibold text-sm text-gray-900 truncate">Agentic Canvas</span>
                            <ChevronDown size={14} className="text-gray-400 group-hover:text-gray-600" />
                        </div>
                        <div className="text-[11px] text-gray-500 truncate">Enterprise Plan</div>
                    </div>
                </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 space-y-6 scrollbar-hide">
                {/* Search & Inbox */}
                <div className="space-y-0.5">
                    <button
                        className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-2 px-3'} py-1.5 text-sm font-medium text-gray-600 rounded-md hover:bg-gray-200/50 transition-all duration-200`}
                        title="Search"
                    >
                        <Search size={16} className="text-gray-500 shrink-0" />
                        <span className={`truncate transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0 hidden' : 'w-auto opacity-100'}`}>
                            Search
                        </span>
                    </button>

                    <NavLink
                        to="/"
                        className={({ isActive }) => `w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'justify-between px-3'} py-1.5 text-sm font-medium rounded-md transition-all duration-200 text-left group ${isActive ? 'bg-gray-100 text-gray-900' : 'text-gray-600 hover:bg-gray-200/50'}`}
                        title="Dashboard"
                    >
                        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-2'} overflow-hidden`}>
                            <Inbox size={16} className="text-gray-500 shrink-0" />
                            <span className={`truncate transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0 hidden' : 'w-auto opacity-100'}`}>
                                Dashboard
                            </span>
                        </div>
                        {!isCollapsed && (
                            <span className="bg-gray-200 text-gray-600 text-[10px] font-bold px-1.5 py-0.5 rounded-[4px] group-hover:bg-gray-300 transition-colors">3</span>
                        )}
                        {isCollapsed && (
                            <div className="absolute right-3 top-3 w-2 h-2 rounded-full bg-blue-500 border border-white" />
                        )}
                    </NavLink>
                </div>

                {/* WORKSPACES Section */}
                <div>
                    {!isCollapsed && (
                        <div className="px-3 mb-2 flex items-center justify-between group h-5">
                            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap overflow-hidden">Workspaces</span>
                            <button
                                onClick={handleCreateWorkspace}
                                className="text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Create Workspace"
                            >
                                <Plus size={12} />
                            </button>
                        </div>
                    )}
                    {isCollapsed && <div className="h-4 w-full flex justify-center items-center mb-2"><div className="h-0.5 w-4 bg-gray-200 rounded"></div></div>}

                    <div className="space-y-0.5">
                        {workspaces.map((ws) => (
                            <NavLink
                                key={ws.id}
                                to={`/workspace/${ws.id}`}
                                className={({ isActive }) =>
                                    `flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-2.5 px-3'} py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${isActive
                                        ? 'bg-white text-gray-900 shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] border border-gray-200/50'
                                        : 'text-gray-600 hover:bg-gray-200/50'
                                    }`
                                }
                                title={ws.title}
                            >
                                <Layers size={16} className="text-gray-500 shrink-0" />
                                <span className={`truncate transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0 hidden' : 'w-auto opacity-100'}`}>
                                    {ws.title}
                                </span>
                            </NavLink>
                        ))}
                    </div>
                </div>

                {/* SHARED Section */}
                <div>
                    {!isCollapsed && (
                        <div className="px-3 mb-2 h-5">
                            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap overflow-hidden">Shared</span>
                        </div>
                    )}
                    {isCollapsed && <div className="h-4 w-full flex justify-center items-center mb-2"><div className="h-0.5 w-4 bg-gray-200 rounded"></div></div>}

                    <div className="space-y-0.5">
                        {shared.map(item => (
                            <button
                                key={item.id}
                                className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-2.5 px-3'} py-1.5 text-sm font-medium text-gray-600 rounded-md hover:bg-gray-200/50 transition-colors text-left`}
                                title={item.title}
                            >
                                <item.icon size={16} className="text-gray-500 shrink-0" />
                                <span className={`truncate transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0 hidden' : 'w-auto opacity-100'}`}>
                                    {item.title}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </nav>

            {/* Footer */}
            <div className={`px-3 mt-auto transition-all duration-300 ${isCollapsed ? 'px-2' : ''}`}>
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className={`w-full flex items-center ${isCollapsed ? 'justify-center' : 'gap-2 px-3'} py-2 text-sm text-gray-500 hover:text-gray-900 transition-colors`}
                    title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                    {isCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} className="text-gray-400 group-hover:text-gray-600" />}
                    <span className={`whitespace-nowrap transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0 hidden' : 'w-auto opacity-100'}`}>
                        Collapse sidebar
                    </span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
