import { useMemo } from 'react';
import { Room } from 'livekit-client';
import {
  type ReceivedChatMessage,
  type TextStreamData,
  useChat,
  useRoomContext,
  useTranscriptions,
} from '@livekit/components-react';

function transcriptionToChatMessage(textStream: TextStreamData, room: Room): ReceivedChatMessage {
  return {
    id: textStream.streamInfo.id,
    timestamp: textStream.streamInfo.timestamp,
    message: textStream.text,
    type: 'chatMessage' as const,
    from:
      textStream.participantInfo.identity === room.localParticipant.identity
        ? room.localParticipant
        : Array.from(room.remoteParticipants.values()).find(
            (p) => p.identity === textStream.participantInfo.identity
          ),
  };
}

export function useChatMessages() {
  const chat = useChat();
  const room = useRoomContext();
  const transcriptions: TextStreamData[] = useTranscriptions();

  const mergedTranscriptions = useMemo(() => {
    const transcriptionsAsMessages = transcriptions.map((transcription) => transcriptionToChatMessage(transcription, room));
    
    console.log('[CHAT-MESSAGES] Transcriptions:', transcriptionsAsMessages.length);
    console.log('[CHAT-MESSAGES] Chat messages:', chat.chatMessages.length);
    
    const merged: Array<ReceivedChatMessage> = [
      ...transcriptionsAsMessages,
      ...chat.chatMessages,
    ];
    
    console.log('[CHAT-MESSAGES] Total merged messages:', merged.length);
    if (merged.length > 0) {
      console.log('[CHAT-MESSAGES] Latest message:', {
        id: merged[merged.length - 1].id,
        message: merged[merged.length - 1].message,
        from: merged[merged.length - 1].from?.identity,
        isLocal: merged[merged.length - 1].from?.isLocal
      });
    }
    
    const sorted = merged.sort((a, b) => a.timestamp - b.timestamp);
    return sorted;
  }, [transcriptions, chat.chatMessages, room]);

  return mergedTranscriptions;
}
