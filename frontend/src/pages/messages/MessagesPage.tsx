import { useEffect, useState } from "react";
import SidebarMessages from "../../components/messages/SidebarMessages";
import MessageContainer from "../../components/messages/MessageContainer";
import { User } from "../../types";

const MessagesPage = () => {
	const [selectedConversation, setSelectedConversation] = useState<User | null>(null);

	return (
		<div className='flex flex-grow h-[calc(100vh-80px)] md:h-screen border-r border-white/5 bg-black overflow-hidden relative'>
			<div className={`flex-shrink-0 w-full md:w-80 lg:w-96 border-r border-white/5 ${selectedConversation ? "hidden md:flex" : "flex"}`}>
				<SidebarMessages
					onSelectConversation={(user) => setSelectedConversation(user)}
					selectedConversation={selectedConversation}
				/>
			</div>
			<div className={`flex-1 ${!selectedConversation ? "hidden md:flex" : "flex"}`}>
				<MessageContainer
					selectedConversation={selectedConversation}
					onBack={() => setSelectedConversation(null)}
				/>
			</div>
		</div>
	);
};

export default MessagesPage;
