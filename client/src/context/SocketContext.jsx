import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";

const socketContext = createContext(null);

export const SocketProvider = ({ children }) => {
    const { token, isAuthenticated } = useAuth();

    const [socket, setSocket] = useState(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        if(!isAuthenticated || !token){
            setSocket(null);
            setIsConnected(false);
            return;
        }

        const newSocket = io(
            import.meta.env.VITE_SOCKET_URL,
            {
                auth: {
                    token
                }
            }
        );

        newSocket.on("connect", () => {
            console.log("Socket connected:",
                newSocket.id
            );

            setIsConnected(true);
        });

        newSocket.on("disconnect", () => {
            console.log("Socket disconnected");
            setIsConnected(false);
        });

        newSocket.on("connect_error", (error) => {
            console.error(
                "Socket connection error",
                error.message
            );
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };


    },[isAuthenticated, token]);

    return (
        <socketContext.Provider
        value={{
            socket,
            isConnected
        }}
        >
            {children}
        </socketContext.Provider>
    )
};

export const useSocket = () => {
    const context = useContext(socketContext);

    if(!context){
        throw new Error(
            "useSocket must be used inside SocketProvider"
        );
    }

    return context;
};