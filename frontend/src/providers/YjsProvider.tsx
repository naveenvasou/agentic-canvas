/**
 * Yjs document provider for real-time canvas synchronization.
 * Uses IndexedDB for offline persistence.
 */
import React, { createContext, useContext, useEffect, useMemo } from 'react';
import * as Y from 'yjs';
import { IndexeddbPersistence } from 'y-indexeddb';

interface YjsContextValue {
    doc: Y.Doc;
    provider: IndexeddbPersistence;
}

const YjsContext = createContext<YjsContextValue | null>(null);

export const useYjs = () => {
    const context = useContext(YjsContext);
    if (!context) {
        throw new Error('useYjs must be used within a YjsProvider');
    }
    return context;
};

interface YjsProviderProps {
    workspaceId: string;
    children: React.ReactNode;
}

export const YjsProvider: React.FC<YjsProviderProps> = ({ workspaceId, children }) => {
    const value = useMemo(() => {
        const doc = new Y.Doc();
        // IndexedDB persistence for offline support
        const provider = new IndexeddbPersistence(`workspace-${workspaceId}`, doc);

        return { doc, provider };
    }, [workspaceId]);

    useEffect(() => {
        return () => {
            value.doc.destroy();
            // Note: IndexeddbPersistence doesn't need explicit cleanup
        };
    }, [value]);

    return (
        <YjsContext.Provider value={value}>
            {children}
        </YjsContext.Provider>
    );
};
