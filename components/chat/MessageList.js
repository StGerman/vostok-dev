import { useRef, useEffect } from "react";
import { ScrollArea } from "~/components/ui/scroll-area";
import MessageItem from "./MessageItem";
import EmptyChannelState from "./EmptyChannelState";

export default function MessageList({ messages, channelName }) {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      block: "end",
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <ScrollArea className="flex-1 p-4">
      {messages.length === 0 ? (
        <EmptyChannelState channelName={channelName} />
      ) : (
        <div className="space-y-4 max-w-4xl mx-auto">
          {messages.map(message => (
            <MessageItem key={message.id} message={message} />
          ))}
          <div ref={messagesEndRef} />
        </div>
      )}
    </ScrollArea>
  );
}
