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

                "Content-Type":

                    "application/json",

                "Authorization":

                    `Bearer ${token}`

            },

            body: JSON.stringify({

                content

            })

        }

    );


    if (!response.ok) {

        throw new Error(

            "Failed to send message"

        );

    }


    if (!response.body) {

        throw new Error(

            "Streaming response is unavailable"

        );

    }


    const reader =

        response.body.getReader();


    const decoder =

        new TextDecoder();


    let completeResponse = "";


    while (true) {

        const {

            value,

            done

        } = await reader.read();


        if (done) {

            break;

        }


        const chunk =

            decoder.decode(

                value,

                {

                    stream: true

                }

            );


        completeResponse += chunk;


        onChunk(

            completeResponse

        );

    }


    return completeResponse;

};