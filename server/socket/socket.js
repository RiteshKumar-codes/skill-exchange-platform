const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Chat = require("../models/Chat");

const connectedUsers = new Map();


const initializeSocket = (io) => {

    // ==========================================
    // SOCKET AUTHENTICATION
    // ==========================================

    io.use(async (socket, next) => {

        try {

            const token =
                socket.handshake.auth?.token;

            if (!token) {

                return next(
                    new Error("Authentication required")
                );
            }


            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );


            const user = await User.findById(
                decoded.userId
            ).select("-password");


            if (!user) {

                return next(
                    new Error("User no longer exists")
                );
            }


            // Attach authenticated user
            // to socket

            socket.user = user;

            next();

        } catch (error) {

            console.error(
                "Socket authentication error:",
                error.message
            );

            next(
                new Error(
                    "Invalid or expired token"
                )
            );
        }

    });


    // ==========================================
    // CONNECTION
    // ==========================================

    io.on("connection", (socket) => {

        const userId = socket.user._id.toString();

        // Join personal room
        socket.join(userId);

        console.log(`User connected: ${userId}`);
        console.log(`Socket ID: ${socket.id}`);
        console.log(`Joined room: ${userId}`);


        // ======================================
        // SEND MESSAGE
        // ======================================

        socket.on("sendMessage", async (data) => {
            try {
                const { receiver, message } = data;

                const sender = socket.user._id;

                // Validate
                if (!receiver || !message || !message.trim()) {
                    return socket.emit("errorMessage", {
                        message: "Receiver and message are required"
                    });
                }

                // Prevent self messaging
                if (
                    receiver.toString() === sender.toString()
                ) {
                    return socket.emit("errorMessage", {
                        message: "You cannot send a message to yourself"
                    });
                }

                // Check receiver
                const receiverUser = await User.findById(receiver);

                if (!receiverUser) {
                    return socket.emit("errorMessage", {
                        message: "Receiver not found"
                    });
                }

                // Create message
                const chat = await Chat.create({
                    sender,
                    receiver,
                    message: message.trim(),
                    status: "sent"
                });

                const messageData = {
                    _id: chat._id,
                    sender: chat.sender.toString(),
                    receiver: chat.receiver.toString(),
                    message: chat.message,
                    status: "sent",
                    createdAt: chat.createdAt
                };

                // Check whether receiver is connected
                const receiverOnline =
                    connectedUsers.has(receiver.toString());

                if (receiverOnline) {
                    chat.status = "delivered";
                    await chat.save();

                    messageData.status = "delivered";
                }

                // Send to RECEIVER
                io.to(receiver.toString()).emit(
                    "newMessage",
                    messageData
                );

                // Send to SENDER
                io.to(sender.toString()).emit(
                    "newMessage",
                    messageData
                );

                console.log(
                    `Message sent: ${sender} -> ${receiver}`
                );

            } catch (error) {
                console.error(
                    "Socket message error:",
                    error
                );

                socket.emit("errorMessage", {
                    message: "Failed to send message"
                });
            }
        });
        // ==========================================
        // CHECK ONLINE STATUS
        // ==========================================

        socket.on(
            "checkOnline",
            (targetUserId) => {

                const isOnline =
                    connectedUsers.has(
                        targetUserId.toString()
                    );


                socket.emit(
                    "userOnlineStatus",
                    {
                        userId:
                            targetUserId,

                        online:
                            isOnline
                    }
                );

            }
        );


        // ==========================================
        // TYPING
        // ==========================================

        socket.on(
            "typing",
            (data) => {

                const {
                    receiver
                } = data;


                if (!receiver) {
                    return;
                }


                const sender =
                    socket.user._id.toString();


                const receiverSocket =
                    connectedUsers.get(
                        receiver.toString()
                    );


                if (receiverSocket) {

                    io.to(
                        receiverSocket
                    ).emit(
                        "userTyping",
                        {
                            sender
                        }
                    );

                }

            }
        );


        // ==========================================
        // STOP TYPING
        // ==========================================

        socket.on(
            "stopTyping",
            (data) => {

                const {
                    receiver
                } = data;


                if (!receiver) {
                    return;
                }


                const sender =
                    socket.user._id.toString();


                const receiverSocket =
                    connectedUsers.get(
                        receiver.toString()
                    );


                if (receiverSocket) {

                    io.to(
                        receiverSocket
                    ).emit(
                        "userStoppedTyping",
                        {
                            sender
                        }
                    );

                }

            }
        );


        // ==========================================
        // MESSAGE SEEN
        // ==========================================

        socket.on(
            "messageSeen",
            async (data) => {

                try {

                    const {
                        messageId
                    } = data;


                    if (!messageId) {
                        return;
                    }


                    const message =
                        await Chat.findById(
                            messageId
                        );


                    if (!message) {
                        return;
                    }


                    // Only receiver can mark
                    // the message as seen

                    if (
                        message.receiver.toString() !==
                        socket.user._id.toString()
                    ) {

                        return socket.emit(
                            "errorMessage",
                            {
                                message:
                                    "You cannot update this message"
                            }
                        );
                    }


                    message.status =
                        "seen";


                    await message.save();


                    // Notify sender

                    const senderSocket =
                        connectedUsers.get(
                            message.sender.toString()
                        );


                    if (senderSocket) {

                        io.to(
                            senderSocket
                        ).emit(
                            "messageSeen",
                            {
                                messageId
                            }
                        );

                    }

                } catch (error) {

                    console.error(
                        "Seen status error:",
                        error
                    );

                }

            }
        );


        // ==========================================
        // DISCONNECT
        // ==========================================

        socket.on("disconnect", () => {
            const currentSocket =
                connectedUsers.get(userId);

            if (currentSocket === socket.id) {
                connectedUsers.delete(userId);
            }

            console.log(
                `User disconnected: ${userId}`
            );
        });

    });

};


module.exports = {
    initializeSocket,
    connectedUsers
};

