import React, { useEffect, useState, useCallback } from 'react';
import "@blocknote/core/fonts/inter.css";
import { useCreateBlockNote } from "@blocknote/react";
// import { BlockNoteView } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import { useParams } from 'react-router-dom';
import './editor.css';

const NotionEditor = () => {
    const { id } = useParams();
    const [title, setTitle] = useState("Untitled");

    // Initialize editor
    const editor = useCreateBlockNote({
        // Basic config; detailed callback logic would need to be implemented for full persistence
    });

    // Note: pageService was removed as we pivoted to Workspace-based architecture.
    // This component is a placeholder for future document editing within a workspace.
    useEffect(() => {
        // Could load document content here if we add document support later
    }, [id]);

    const handleTitleChange = (e: React.FormEvent<HTMLHeadingElement>) => {
        setTitle(e.currentTarget.textContent || "");
    };

    return (
        <div className="w-full max-w-4xl mx-auto py-12 px-8 min-h-screen">
            <div className="mb-8">
                <h1
                    className="text-4xl font-bold text-gray-800 mb-4 outline-none placeholder:text-gray-300 bg-transparent"
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleTitleChange}
                >
                    {title}
                </h1>
            </div>
            <div className="-ml-12">
                <BlockNoteView editor={editor} theme={"light"} />
            </div>
        </div>
    );
};

export default NotionEditor;
