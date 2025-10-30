import type { ChatMessage, AIResponse } from "../types";
import { API_BASE_URL } from './api';

interface ProcessQueryArgs {
    history: ChatMessage[];
    currentUserMessage: ChatMessage;
    files: File[];
    onStatusChange: (status: string) => void;
}

export const processQuery = async ({
    history,
    currentUserMessage,
    files,
    onStatusChange,
}: ProcessQueryArgs): Promise<AIResponse> => {
    
    onStatusChange("Sending to server...");

    const formData = new FormData();

    // The backend expects JSON strings for structured data
    formData.append('history', JSON.stringify(history));
    formData.append('current_user_message', JSON.stringify(currentUserMessage));

    // Append each file to the form data
    files.forEach(file => {
        formData.append('files', file);
    });

    try {
        const response = await fetch(`${API_BASE_URL}/api/chat`, {
            method: 'POST',
            body: formData,
        });

        onStatusChange("Processing response...");

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ detail: 'An unknown error occurred' }));
            throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
        }

        const result: AIResponse = await response.json();
        onStatusChange("Done.");
        return result;

    } catch (error) {
        console.error("Error processing query:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to connect to the backend: ${error.message}`);
        }
        throw new Error("An unknown error occurred while connecting to the backend.");
    }
};
