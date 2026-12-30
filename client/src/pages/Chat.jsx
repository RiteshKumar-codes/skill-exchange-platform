import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import { useSocket } from "../context/SocketContext";
import { useAuth } from "../context/AuthContext";

const Chat = () => {

    const { socket, isConnected } = useSocket();
    const { user } = useAuth();

    const location = useLocation();

    const selectedUser = location.state?.user || null;

    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [online, setOnline] = useState(false);


    // ==========================================
    // SOCKET LISTENERS
    // ==========================================

    useEffect(() => {

        if (!socket || !selectedUser) {
            return;
        }


        // --------------------------------------
        // Receive new message
        // --------------------------------------

        const handleNewMessage = (newMessage) => {

            const senderId =
                newMessage.sender?.toString();

            const receiverId =
                newMessage.receiver?.toString();

            const selectedUserId =
                selectedUser._id?.toString();

            // Only show messages belonging
            // to this conversation

            if (
                senderId === selectedUserId ||
                receiverId === selectedUserId
            ) {

                setMessages((previousMessages) => [
                    ...previousMessages,
                    newMessage
                ]);

            }
        };


        // --------------------------------------
        // Someone is typing
        // --------------------------------------

        const handleUserTyping = (data) => {

            if (!data?.sender) {
                return;
            }

            if (
                data.sender.toString() ===
                selectedUser._id.toString()
            ) {

                setIsTyping(true);

            }
        };


        // --------------------------------------
        // Someone stopped typing
        // --------------------------------------

        const handleUserStoppedTyping = (data) => {

            if (!data?.sender) {
                return;
            }

            if (
                data.sender.toString() ===
                selectedUser._id.toString()
            ) {

                setIsTyping(false);

            }
        };


        // --------------------------------------
        // Online status
        // --------------------------------------

        const handleOnlineStatus = (data) => {

            if (!data?.userId) {
                return;
            }

            if (
                data.userId.toString() ===
                selectedUser._id.toString()
            ) {

                setOnline(data.online);

            }
        };


        // Register events

        socket.on(
            "newMessage",
            handleNewMessage
        );

        socket.on(
            "userTyping",
            handleUserTyping
        );

        socket.on(
            "userStoppedTyping",
            handleUserStoppedTyping
        );

        socket.on(
            "userOnlineStatus",
            handleOnlineStatus
        );


        // Check whether selected user is online

        socket.emit(
            "checkOnline",
            selectedUser._id
        );


        // Cleanup

        return () => {

            socket.off(
                "newMessage",
                handleNewMessage
            );

            socket.off(
                "userTyping",
                handleUserTyping
            );

            socket.off(
                "userStoppedTyping",
                handleUserStoppedTyping
            );

            socket.off(
                "userOnlineStatus",
                handleOnlineStatus
            );

        };

    }, [socket, selectedUser]);


    // ==========================================
    // SEND MESSAGE
    // ==========================================

    const sendMessage = () => {

        if (!socket) {
            return;
        }

        if (!isConnected) {
            return;
        }

        if (!selectedUser) {
            return;
        }

        if (!message.trim()) {
            return;
        }


        socket.emit(
            "sendMessage",
            {
                receiver: selectedUser._id,
                message: message.trim()
            }
        );


        setMessage("");


        // Tell receiver that typing stopped

        socket.emit(
            "stopTyping",
            {
                receiver: selectedUser._id
            }
        );

    };


    // ==========================================
    // CURRENT USER IS TYPING
    // ==========================================

    const handleInputChange = (event) => {

        const value = event.target.value;

        setMessage(value);


        if (!socket || !selectedUser) {
            return;
        }


        if (value.trim()) {

            socket.emit(
                "typing",
                {
                    receiver: selectedUser._id
                }
            );

        } else {

            socket.emit(
                "stopTyping",
                {
                    receiver: selectedUser._id
                }
            );

        }

    };


    // ==========================================
    // CURRENT USER STOPPED TYPING
    // ==========================================

    const handleStopTyping = () => {

        if (!socket || !selectedUser) {
            return;
        }


        socket.emit(
            "stopTyping",
            {
                receiver: selectedUser._id
            }
        );

    };


    // ==========================================
    // ENTER KEY
    // ==========================================

    const handleKeyDown = (event) => {

        if (event.key === "Enter") {

            event.preventDefault();

            sendMessage();

        }

    };


    // ==========================================
    // UI
    // ==========================================

    return (

        <div className="chat-container">
            <div className="page-heading chat-page-heading">
                <div>
                    <span className="eyebrow">Messages</span>
                    <h1>Chat</h1>
                </div>
                <span className={`connection-pill ${isConnected ? "connected" : ""}`}>
                    <span />
                    {isConnected ? "Connected" : "Disconnected"}
                </span>
            </div>


            {/* No user selected */}

            {!selectedUser && (
                <div className="empty-state chat-empty">
                    <div className="empty-icon">Chat</div>
                    <h2>Select a conversation</h2>
                    <p>Choose a person from Discover to start messaging.</p>
                </div>
            )}


            {/* Selected user */}

            {selectedUser && (

                <>

                    {/* ==========================
                        CHAT HEADER
                    =========================== */}

                    <div className="chat-header">
                        <div className="chat-user">
                            <div className="chat-avatar">
                                {selectedUser.name
                                    ?.split(" ")
                                    .map((part) => part[0])
                                    .join("")
                                    .slice(0, 2)
                                    .toUpperCase() || "ME"}
                            </div>
                            <div>
                                <h3>{selectedUser.name}</h3>
                                <p>
                                    <span className={online ? "online-dot" : "offline-dot"} />
                                    {online ? "Online" : "Offline"}
                                </p>
                            </div>
                        </div>

                    </div>


                    {/* ==========================
                        MESSAGES
                    =========================== */}

                    <div className="messages">

                        {messages.map(
                            (item, index) => {

                                const isOwnMessage =
                                    item.sender?.toString() ===
                                    user?._id?.toString();


                                return (

                                    <div
                                        key={
                                            item._id ||
                                            index
                                        }

                                        className={
                                            isOwnMessage
                                                ? "message own"
                                                : "message"
                                        }
                                    >

                                        <p>
                                            {item.message}
                                        </p>


                                        <small>
                                            {
                                                item.status ||
                                                "sent"
                                            }
                                        </small>

                                    </div>

                                );

                            }
                        )}


                        {/* Typing indicator */}

                        {isTyping && (

                            <p>

                                {selectedUser.name}
                                {" "}
                                is typing...

                            </p>

                        )}

                    </div>


                    {/* ==========================
                        INPUT
                    =========================== */}

                    <div className="chat-input">

                        <input

                            type="text"

                            value={message}

                            onChange={
                                handleInputChange
                            }

                            onBlur={
                                handleStopTyping
                            }

                            onKeyDown={
                                handleKeyDown
                            }

                            placeholder={
                                "Type a message..."
                            }

                        />


                        <button
                            className="chat-send"
                            onClick={sendMessage}
                            disabled={
                                !isConnected ||
                                !message.trim()
                            }
                        >
                            Send
                        </button>

                    </div>

                </>

            )}

        </div>
    );
};


export default Chat;