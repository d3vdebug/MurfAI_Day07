'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { AppConfig } from '@/app-config';
import { ChatTranscript } from '@/components/app/chat-transcript';
import { PreConnectMessage } from '@/components/app/preconnect-message';
import { TileLayout } from '@/components/app/tile-layout';
import {
  AgentControlBar,
  type ControlBarControls,
} from '@/components/livekit/agent-control-bar/agent-control-bar';
import { LoadingIndicator, PulseIndicator } from '@/components/app/loading-indicator';
import { useChatMessages } from '@/hooks/useChatMessages';
import { useConnectionTimeout } from '@/hooks/useConnectionTimout';
import { useDebugMode } from '@/hooks/useDebug';
import { cn } from '@/lib/utils';
import { ScrollArea } from '../livekit/scroll-area/scroll-area';

const IN_DEVELOPMENT = process.env.NODE_ENV !== 'production';

interface FadeProps {
  top?: boolean;
  bottom?: boolean;
  className?: string;
}

export function Fade({ top = false, bottom = false, className }: FadeProps) {
  return (
    <div
      className={cn(
        'from-background pointer-events-none h-4 bg-linear-to-b to-transparent',
        top && 'bg-linear-to-b',
        bottom && 'bg-linear-to-t',
        className
      )}
    />
  );
}

interface SessionViewProps {
  appConfig: AppConfig;
}

export const SessionView = ({
  appConfig,
  ...props
}: React.ComponentProps<'section'> & SessionViewProps) => {
  useConnectionTimeout(200_000);
  useDebugMode({ enabled: IN_DEVELOPMENT });

  const messages = useChatMessages();
  const [chatOpen, setChatOpen] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const controls: ControlBarControls = {
    leave: true,
    microphone: true,
    chat: appConfig.supportsChatInput,
    camera: appConfig.supportsVideoInput,
    screenShare: appConfig.supportsVideoInput,
  };

  useEffect(() => {
    const lastMessage = messages.at(-1);
    
    if (scrollAreaRef.current && lastMessage) {
      // Force immediate scroll to bottom when any new message is added
      const scrollToBottom = () => {
        if (scrollAreaRef.current) {
          // Get the actual scrollable container (first child of ScrollArea)
          const scrollableContainer = scrollAreaRef.current.querySelector('div > div');
          if (scrollableContainer) {
            scrollableContainer.scrollTop = scrollableContainer.scrollHeight;
          }
          // Also scroll the main container as fallback
          scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
        }
      };
      
      // Immediate scroll
      scrollToBottom();
      
      // Multiple scroll attempts at different intervals to handle various scenarios
      setTimeout(scrollToBottom, 10);
      setTimeout(scrollToBottom, 50);
      setTimeout(scrollToBottom, 100);
      setTimeout(scrollToBottom, 200);
      setTimeout(scrollToBottom, 400);
    }
  }, [messages]);

  // Add MutationObserver to detect when new content is added to the chat
  useEffect(() => {
    if (!scrollAreaRef.current) return;

    const scrollableContainer = scrollAreaRef.current.querySelector('div > div');
    if (!scrollableContainer) return;

    const observer = new MutationObserver((mutations) => {
      // Check if any mutations added new nodes (new messages)
      const hasNewNodes = mutations.some(mutation => 
        mutation.type === 'childList' && mutation.addedNodes.length > 0
      );

      if (hasNewNodes) {
        // Scroll to bottom when new content is added
        scrollableContainer.scrollTop = scrollableContainer.scrollHeight;
      }
    });

    observer.observe(scrollableContainer, {
      childList: true,
      subtree: true
    });

    return () => {
      observer.disconnect();
    };
  }, [messages]);

  const hasMessages = messages.length > 0;

  return (
    <section className="bg-background relative z-10 h-full w-full overflow-hidden" {...props}>
      {/* Connection Status */}
      <div className="fixed top-4 left-4 z-50 flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-3 py-1 border border-border/50">
        <PulseIndicator active={hasMessages} color="success" />
        <span className="text-xs font-medium text-muted-foreground">Connected</span>
      </div>

      {/* Main Layout - Centered Chat */}
      <div className="h-full w-full flex items-center justify-center">
        {/* Chat Container - Centered with max width */}
        <div className="w-full max-w-4xl mx-auto h-full relative flex flex-col">
          {/* Chat Transcript - Fixed Height Area */}
          <div className="flex-1 pt-20 pb-48" style={{ height: 'calc(100vh - 180px)' }}>
            <Fade top className="absolute inset-x-4 top-16 h-40 z-10" />
            <ScrollArea ref={scrollAreaRef} className="px-4 h-full">
              <div className="min-h-full flex flex-col">
                {!hasMessages ? (
                  <div className="flex items-center justify-center min-h-[200px]">
                    <LoadingIndicator 
                      message="Connecting to agent..." 
                      size="sm"
                      className="text-center"
                    />
                  </div>
                ) : (
                  <ChatTranscript
                    hidden={false}
                    messages={messages}
                    className="max-w-2xl w-full mx-auto space-y-3 transition-all duration-300 ease-out"
                  />
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Tile Layout - Centered */}
          <div className="absolute top-10 left-0 right-0 h-full pointer-events-none flex justify-center z-[60]">
            <div className="w-full max-w-2xl">
              <TileLayout chatOpen={true} />
            </div>
          </div>
        </div>

        {/* Bottom Controls - Fixed Position */}
        <div className="fixed bottom-4 left-1/2 right-4 md:left-1/2 md:right-6 transform -translate-x-1/2 z-40 max-w-2xl w-full px-4">
          {appConfig.isPreConnectBufferEnabled && (
            <div className="pb-4">
              <PreConnectMessage messages={messages} className="max-w-2xl mx-auto" />
            </div>
          )}
          <div className="bg-background/95 backdrop-blur-md rounded-2xl border border-border/50 shadow-xl">
            <Fade bottom className="absolute inset-x-0 top-0 h-4 -translate-y-full" />
            <AgentControlBar controls={controls} onChatOpenChange={setChatOpen} chatOpen={true} />
          </div>
        </div>
      </div>
    </section>
  );
};
