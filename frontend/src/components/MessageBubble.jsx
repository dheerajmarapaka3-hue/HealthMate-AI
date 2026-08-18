import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";


function MessageBubble({
    message
}) {

    return (

        <div className="message-bubble">

            <ReactMarkdown
                remarkPlugins={[
                    remarkGfm
                ]}
            >

                {message.content}

            </ReactMarkdown>

        </div>

    );

}


export default MessageBubble;