import { useEffect } from "react";
import { useSocketContext } from "../context/SocketContext";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

const useListenNotifications = () => {
    const { socket } = useSocketContext();
    const queryClient = useQueryClient();

    useEffect(() => {
        socket?.on("newNotification", (notification) => {
            // Invalidate notifications query to refetch
            queryClient.invalidateQueries({ queryKey: ["notifications"] });
            
            // Show a premium toast
            toast.success(`New signal received!`, {
                icon: "🔔",
                style: {
                    background: '#1A1A1A',
                    color: '#fff',
                    border: '1px solid rgba(255,255,255,0.1)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '16px',
                    fontFamily: 'Outfit, sans-serif'
                },
            });
        });

        return () => socket?.off("newNotification");
    }, [socket, queryClient]);
};

export default useListenNotifications;
