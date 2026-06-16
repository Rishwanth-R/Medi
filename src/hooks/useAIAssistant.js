import { useState, useCallback } from 'react';
import useAuthStore from '../store/authStore';
import { simulateAIResponse } from '../services/aiService';

export default function useAIAssistant() {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState([
    {
      id: 'msg_welcome',
      sender: 'ai',
      text: `Hello ${user?.name || 'there'}! I'm your MediCare AI health companion. I'm aware of your profile (such as conditions like ${user?.conditions?.join(', ') || 'none'} and your allergies like ${user?.allergies?.join(', ') || 'none'}). How can I help you today?`,
      timestamp: new Date(),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const sendMessage = useCallback(async (text) => {
    if (!text.trim()) return;

    const userMessage = {
      id: 'msg_' + Date.now(),
      sender: 'user',
      text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    // Prepare container for the streaming AI response
    const aiMessageId = 'msg_ai_' + Date.now();
    const aiPlaceholder = {
      id: aiMessageId,
      sender: 'ai',
      text: '',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, aiPlaceholder]);

    try {
      // Check for emergency keywords
      const emergencyKeywords = ['chest pain', 'heart attack', 'emergency', 'unconscious', 'breathing difficulty', 'choking'];
      const isEmergency = emergencyKeywords.some(keyword => text.toLowerCase().includes(keyword));

      if (isEmergency) {
        // Handle immediate warning before typing
        setIsTyping(false);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === aiMessageId
              ? {
                  ...msg,
                  text: "⚠️ **CRITICAL WARNING:** You mentioned a potential medical emergency. If you are in immediate danger or experiencing severe pain, please tap the RED **Emergency Button** on the homepage or call emergency services (102 or 112) immediately! Do not wait for AI advice.",
                }
              : msg
          )
        );
        return;
      }

      await simulateAIResponse(text, (chunk) => {
        setIsTyping(false);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === aiMessageId
              ? { ...msg, text: chunk }
              : msg
          )
        );
      });
    } catch (error) {
      console.error('Failed to get AI response', error);
      setIsTyping(false);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === aiMessageId
            ? { ...msg, text: "I'm sorry, I encountered a temporary connection issue. Please try again." }
            : msg
        )
      );
    }
  }, [user]);

  const clearHistory = useCallback(() => {
    setMessages([
      {
        id: 'msg_welcome',
        sender: 'ai',
        text: `Hello ${user?.name || 'there'}! I'm your MediCare AI health companion. How can I help you today?`,
        timestamp: new Date(),
      },
    ]);
  }, [user]);

  return {
    messages,
    isTyping,
    sendMessage,
    clearHistory,
  };
}
