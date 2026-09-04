import apiClient from "./apiClient";


export const getConversations = async () => {

    const response = await apiClient.get(

        "/conversations"

    );


    return response.data;

};


export const createConversation = async (

    title

) => {

    const response = await apiClient.post(

        "/conversations",

        {

            title

        }

    );


    return response.data;

};


export const updateConversationTitle = async (

    conversationId,

    title

) => {

    const response = await apiClient.patch(

        `/conversations/${conversationId}/title`,

        null,

        {

            params: {

                title

            }

        }

    );


    return response.data;

};


export const togglePinConversation = async (

    conversationId

) => {

    const response = await apiClient.patch(

        `/conversations/${conversationId}/pin`

    );


    return response.data;

};


export const deleteConversation = async (

    conversationId

) => {

    const response = await apiClient.delete(

        `/conversations/${conversationId}`

    );


    return response.data;

};


export const getMessages = async (

    conversationId

) => {

    const response = await apiClient.get(

        `/conversations/${conversationId}/messages`

    );


    return response.data;

};


export const sendMessageStream = async (
    conversationId,
    content,
    onChunk
) => {
    const token = localStorage.getItem(
        "access_token"
    );

    const response = await fetch(
        `http://127.0.0.1:8000/conversations/${conversationId}/messages`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({
                content
            })
        }
    );

    if (!response.ok) {
        let errorMessage = "Failed to send message";

        try {
            const errorData = await response.json();

            if (errorData.detail) {
                errorMessage = errorData.detail;
            }
        } catch {
            // Ignore JSON parsing errors
        }

        throw new Error(errorMessage);
    }

    if (!response.body) {
        throw new Error(
            "Streaming response is not supported by this browser"
        );
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = "";
    let completeResponse = "";

    while (true) {
        const { value, done } = await reader.read();

        if (done) {
            break;
        }

        buffer += decoder.decode(
            value,
            { stream: true }
        );

        const lines = buffer.split("\n");

        buffer = lines.pop() || "";

        for (const line of lines) {
            if (!line.trim()) {
                continue;
            }

            let event;

            try {
                event = JSON.parse(line);
            } catch {
                continue;
            }

            if (event.type === "chunk") {
                completeResponse += event.content || "";
                onChunk(completeResponse);
            }

            else if (event.type === "error") {
                throw new Error(
                    event.detail || "AI service error"
                );
            }

            else if (
                event.type === "done" &&
                event.message &&
                typeof event.message.content === "string"
            ) {
                completeResponse = event.message.content;
            }
        }
    }

    if (buffer.trim()) {
        try {
            const event = JSON.parse(buffer);

            if (event.type === "chunk") {
                completeResponse += event.content || "";
                onChunk(completeResponse);
            }

            else if (event.type === "error") {
                throw new Error(
                    event.detail || "AI service error"
                );
            }

            else if (
                event.type === "done" &&
                event.message &&
                typeof event.message.content === "string"
            ) {
                completeResponse = event.message.content;
            }

        } catch (error) {
            if (
                error instanceof Error &&
                error.message !== "Unexpected end of JSON input"
            ) {
                throw error;
            }
        }
    }

    if (!completeResponse.trim()) {
        throw new Error(
            "AI response content is empty"
        );
    }

    return completeResponse;
};
