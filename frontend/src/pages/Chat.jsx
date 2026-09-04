import {
    useEffect,
    useRef,
    useState
} from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { Pin, PinOff, Trash2, ArrowUp, LogOut } from "lucide-react";

import {
    getConversations,
    createConversation,
    updateConversationTitle,
    togglePinConversation,
    deleteConversation,
    getMessages,
    sendMessageStream
} from "../api/chatApi";


function Chat() {

    const [
        conversations,
        setConversations
    ] = useState([]);


    const [
        activeConversation,
        setActiveConversation
    ] = useState(null);


    const [
        messages,
        setMessages
    ] = useState([]);


    const [
        messageInput,
        setMessageInput
    ] = useState("");


    const [
        loading,
        setLoading
    ] = useState(false);


    const [
        streamingResponse,
        setStreamingResponse
    ] = useState("");


    const messagesContainerRef =
        useRef(null);


    const shouldAutoScrollRef =
        useRef(true);


    useEffect(() => {

        loadConversations();

    }, []);


    const loadConversations = async () => {

        try {

            const data =
                await getConversations();


            setConversations(data);

        } catch (error) {

            console.error(
                "Failed to load conversations:",
                error
            );

        }

    };


    const isUserNearBottom = () => {

        const container =
            messagesContainerRef.current;


        if (!container) {

            return true;

        }


        const distanceFromBottom =
            container.scrollHeight -
            container.scrollTop -
            container.clientHeight;


        return distanceFromBottom < 150;

    };


    const handleMessagesScroll = () => {

        shouldAutoScrollRef.current =
            isUserNearBottom();

    };


    useEffect(() => {

        if (
            shouldAutoScrollRef.current
        ) {

            const container =
                messagesContainerRef.current;


            if (container) {

                container.scrollTo({

                    top:
                        container.scrollHeight,

                    behavior:
                        "smooth"

                });

            }

        }

    }, [

        messages,
        streamingResponse

    ]);


    const handleCreateConversation = async () => {

        try {

            const conversation =
                await createConversation(
                    "New Conversation"
                );


            setConversations(
                previous => [
                    conversation,
                    ...previous
                ]
            );


            setActiveConversation(
                conversation
            );


            setMessages([]);


            setStreamingResponse("");


            shouldAutoScrollRef.current =
                true;


        } catch (error) {

            console.error(
                "Failed to create conversation:",
                error
            );

        }

    };


    const handleSelectConversation = async (
        conversation
    ) => {

        setActiveConversation(
            conversation
        );


        setStreamingResponse("");


        setMessages([]);


        shouldAutoScrollRef.current =
            true;


        try {

            const data =
                await getMessages(
                    conversation.id
                );


            setMessages(data);


        } catch (error) {

            console.error(
                "Failed to load messages:",
                error
            );

        }

    };


    const generateConversationTitle = (
        content
    ) => {

        const cleanContent =
            content
                .replace(
                    /\s+/g,
                    " "
                )
                .trim();


        if (
            cleanContent.length <= 45
        ) {

            return cleanContent;

        }


        return (
            cleanContent.substring(
                0,
                45
            ) + "..."
        );

    };


    const handleTogglePin = async (
        conversationId
    ) => {

        try {

            const updatedConversation =
                await togglePinConversation(
                    conversationId
                );


            setConversations(
                previous =>
                    previous
                        .map(
                            conversation =>
                                conversation.id ===
                                updatedConversation.id
                                    ? updatedConversation
                                    : conversation
                        )
                        .sort(
                            (a, b) => {

                                if (
                                    a.is_pinned !==
                                    b.is_pinned
                                ) {

                                    return (
                                        Number(
                                            b.is_pinned
                                        ) -
                                        Number(
                                            a.is_pinned
                                        )
                                    );

                                }


                                return (
                                    new Date(
                                        b.updated_at
                                    ) -
                                    new Date(
                                        a.updated_at
                                    )
                                );

                            }
                        )
            );


            if (
                activeConversation?.id ===
                updatedConversation.id
            ) {

                setActiveConversation(
                    updatedConversation
                );

            }


        } catch (error) {

            console.error(
                "Failed to toggle pin:",
                error
            );

        }

    };


    const handleDeleteConversation = async (
        conversationId
    ) => {

        const confirmed =
            window.confirm(
                "Are you sure you want to delete this conversation?"
            );


        if (!confirmed) {

            return;

        }


        try {

            await deleteConversation(
                conversationId
            );


            const remainingConversations =
                conversations.filter(
                    conversation =>
                        conversation.id !==
                        conversationId
                );


            setConversations(
                remainingConversations
            );


            if (
                activeConversation?.id ===
                conversationId
            ) {

                setActiveConversation(
                    null
                );


                setMessages([]);


                setStreamingResponse("");

            }


        } catch (error) {

            console.error(
                "Failed to delete conversation:",
                error
            );

        }

    };


    const handleSendMessage = async () => {

        if (
            !messageInput.trim() ||
            !activeConversation ||
            loading
        ) {

            return;

        }


        const content =
            messageInput.trim();


        const isFirstMessage =
            messages.length === 0;


        setMessageInput("");


        setLoading(true);


        setStreamingResponse("");


        shouldAutoScrollRef.current =
            true;


        const userMessage = {

            id: `temporary-user-${Date.now()}`,

            role: "user",

            content

        };


        setMessages(
            previous => [
                ...previous,
                userMessage
            ]
        );


        try {

            if (
                isFirstMessage
            ) {

                const newTitle =
                    generateConversationTitle(
                        content
                    );


                const updatedConversation =
                    await updateConversationTitle(
                        activeConversation.id,
                        newTitle
                    );


                setActiveConversation(
                    updatedConversation
                );


                setConversations(
                    previous =>
                        previous.map(
                            conversation =>
                                conversation.id ===
                                updatedConversation.id
                                    ? updatedConversation
                                    : conversation
                        )
                );

            }


            const completeResponse =
                await sendMessageStream(
                    activeConversation.id,
                    content,
                    response => {

                        setStreamingResponse(
                            response
                        );

                    }
                );


            const aiMessage = {

                id: `temporary-ai-${Date.now()}`,

                role: "assistant",

                content: completeResponse

            };


            setMessages(
                previous => [
                    ...previous,
                    aiMessage
                ]
            );


            setStreamingResponse("");


        } catch (error) {

            console.error("Failed to send message:", error); console.error("ERROR MESSAGE:", error?.message);


            setStreamingResponse(
                "I was unable to process your request right now. Please try again."
            );

        } finally {

            setLoading(false);

        }

    };


    const handleKeyDown = (
        event
    ) => {

        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {

            event.preventDefault();


            handleSendMessage();

        }

    };


    const handleLogout = () => {

        localStorage.removeItem(
            "access_token"
        );


        window.location.href = "/";

    };


    return (

        <div className="chat-page">

            <aside className="sidebar">

                <div className="sidebar-brand">

                    <div className="sidebar-logo">

                        

                    </div>


                    <div>

                        <div className="sidebar-brand-text">

                            HealthMate AI

                        </div>


                        <div className="sidebar-brand-subtitle">

                            Intelligent health companion

                        </div>

                    </div>

                </div>


                <button

                    className="new-chat-button"

                    onClick={
                        handleCreateConversation
                    }

                >

                    <span>

                        +

                    </span>


                    <span>

                        New conversation

                    </span>

                </button>


                <div className="conversation-section">

                    <div className="conversation-label">

                        Your conversations

                    </div>


                    {conversations.map(

                        conversation => (

                            <div

                                key={
                                    conversation.id
                                }

                                className={
                                    `conversation-item-wrapper ${
                                        activeConversation?.id ===
                                        conversation.id
                                            ? "active"
                                            : ""
                                    }`
                                }

                            >

                                <button

                                    className="conversation-item"

                                    onClick={() =>
                                        handleSelectConversation(
                                            conversation
                                        )
                                    }

                                >

                                    <span className="conversation-title">

                                        {

                                            conversation.is_pinned
                                                ? <Pin size={16} strokeWidth={2} />
                                                : ""

                                        }


                                        {

                                            conversation.title

                                        }

                                    </span>

                                </button>


                                <div className="conversation-actions">

                                    <button

                                        className="conversation-action-button"

                                        title={
                                            conversation.is_pinned
                                                ? "Unpin conversation"
                                                : "Pin conversation"
                                        }

                                        onClick={() =>
                                            handleTogglePin(
                                                conversation.id
                                            )
                                        }

                                    >

                                        {

                                            conversation.is_pinned
                                                ? <Pin size={16} strokeWidth={2} />
                                                : <PinOff size={16} strokeWidth={2} />

                                        }

                                    </button>


                                    <button

                                        className="conversation-action-button delete"

                                        title="Delete conversation"

                                        onClick={() =>
                                            handleDeleteConversation(
                                                conversation.id
                                            )
                                        }

                                    >

                                        <Trash2 size={16} strokeWidth={2} />

                                    </button>

                                </div>

                            </div>

                        )

                    )}

                </div>


                <button

                    className="logout-button"

                    onClick={
                        handleLogout
                    }

                >

                    <span>

                        <LogOut size={18} strokeWidth={2} />

                    </span>


                    <span>

                        Sign out

                    </span>

                </button>

            </aside>


            <main className="chat-main">

                <header className="chat-header">

                    <div className="chat-header-title">

                        {

                            activeConversation
                                ? activeConversation.title
                                : "HealthMate AI"

                        }

                    </div>


                    <div className="status">

                        <span className="status-dot" />

                        AI online

                    </div>

                </header>


                <section

                    className="messages-container"

                    ref={
                        messagesContainerRef
                    }

                    onScroll={
                        handleMessagesScroll
                    }

                >

                    {!activeConversation && (

                        <div className="empty-state">

                            <div className="empty-icon">

                                

                            </div>


                            <h2>

                                Your health, understood better.

                            </h2>


                            <p>

                                Start a conversation with your AI health companion.

                            </p>

                        </div>

                    )}


                    {activeConversation &&

                        messages.length === 0 &&

                        !streamingResponse && (

                            <div className="empty-state">

                                <div className="empty-icon">

                                    

                                </div>


                                <h2>

                                    How can I help you today?

                                </h2>


                                <p>

                                    Ask a health-related question to get started.

                                </p>

                            </div>

                        )

                    }


                    {messages.map(

                        message => (

                            <div

                                key={
                                    message.id
                                }

                                className={
                                    `message-row ${
                                        message.role
                                    }`
                                }

                            >

                                <div

                                    className={
                                        `message-bubble ${
                                            message.role
                                        }`
                                    }

                                >

                                    <div className="message-role">

                                        {

                                            message.role ===
                                            "user"
                                                ? "You"
                                                : "HealthMate AI"

                                        }

                                    </div>


                                    <div>

    <ReactMarkdown
        remarkPlugins={[remarkGfm]}
    >
        {message.content}
    </ReactMarkdown>

</div>

                                </div>

                            </div>

                        )

                    )}


                    {streamingResponse && (

                        <div className="message-row assistant">

                            <div className="message-bubble assistant">

                                <div className="message-role">

                                    HealthMate AI

                                </div>


                                <div>

    <ReactMarkdown
        remarkPlugins={[remarkGfm]}
    >
        {streamingResponse}
    </ReactMarkdown>

</div>

                            </div>

                        </div>

                    )}


                    {loading &&

                        !streamingResponse && (

                            <div className="message-row assistant">

                                <div className="message-bubble assistant">

                                    <div className="message-role">

                                        HealthMate AI

                                    </div>


                                    <div className="typing-indicator">

                                        <span />

                                        <span />

                                        <span />

                                    </div>

                                </div>

                            </div>

                        )

                    }

                </section>


                {activeConversation && (

                    <div className="input-area">

                        <div className="input-wrapper">

                            <textarea

                                className="message-input"

                                value={
                                    messageInput
                                }

                                onChange={event =>
                                    setMessageInput(
                                        event.target.value
                                    )
                                }

                                onKeyDown={
                                    handleKeyDown
                                }

                                placeholder={
                                    "Ask HealthMate AI anything..."
                                }

                                disabled={
                                    loading
                                }

                                rows={1}

                            />


                            <button

                                className="send-button"

                                onClick={
                                    handleSendMessage
                                }

                                disabled={
                                    loading ||
                                    !messageInput.trim()
                                }

                            >

                                <ArrowUp size={18} strokeWidth={2.5} />

                            </button>

                        </div>


                        <div className="disclaimer">

                            HealthMate AI provides educational information and does not replace professional medical advice.

                        </div>

                    </div>

                )}

            </main>

        </div>

    );

}


export default Chat;









