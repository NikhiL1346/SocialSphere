import { useEffect, useState } from "react";
import SidebarMessages from "../../components/messages/SidebarMessages";
import MessageContainer from "../../components/messages/MessageContainer";
import { User } from "../../types";

const MessagesPage = () => {
	const [selectedConversation, setSelectedConversation] = useState<User | null>(null);

	return (
		<div className='flex flex-grow h-screen border-r border-white/5 bg-black overflow-hidden'>
			<SidebarMessages
				onSelectConversation={(user) => setSelectedConversation(user)}
				selectedConversation={selectedConversation}
			/>
			<MessageContainer
				selectedConversation={selectedConversation}
				onBack={() => setSelectedConversation(null)}
			/>
		</div>
	);
};

export default MessagesPage;
