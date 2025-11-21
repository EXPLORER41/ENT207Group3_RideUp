import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Send, Sparkles, Bike } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function AIChat() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: rides } = useQuery({
    queryKey: ['rides'],
    queryFn: async () => {
      const user = await base44.auth.me();
      return base44.entities.Ride.filter({ created_by: user.email }, '-ride_date');
    },
    initialData: [],
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Welcome message
    setMessages([{
      role: "ai",
      content: "👋 Hey there! I'm RideUp AI, your smart cycling companion! 🚴‍♂️\n\nI can help you with cycling tips, training advice, route recommendations around XJTLU Taicang, safety guidelines, and personalized coaching based on your profile.\n\nWhat would you like to know about cycling today?",
      timestamp: new Date()
    }]);
  }, []);

  const quickSuggestions = [
    "How to start cycling",
    "Best campus routes",
    "Training tips"
  ];

  const handleSuggestionClick = (suggestion) => {
    handleSendMessage(suggestion);
  };

  const handleSendMessage = async (messageText = null) => {
    const textToSend = messageText || input;
    if (!textToSend.trim()) return;

    const userMessage = {
      role: "user",
      content: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    // Build context about the user
    const totalDistance = rides.reduce((sum, ride) => sum + (ride.distance || 0), 0);
    const totalRides = rides.length;
    const avgDistance = totalRides > 0 ? totalDistance / totalRides : 0;

    const userContext = `
User Profile:
- Name: ${user?.full_name || "User"}
- Email: ${user?.email || "N/A"}
- XJTLU Role: ${user?.xjtlu_role || "Not specified"}
- School: ${user?.xjtlu_school || "Not specified"}
- Year: ${user?.xjtlu_year || "Not specified"}
- Major: ${user?.xjtlu_major || "Not specified"}

Riding Statistics:
- Total rides: ${totalRides}
- Total distance: ${totalDistance.toFixed(1)} km
- Average distance per ride: ${avgDistance.toFixed(1)} km
    `.trim();

    const systemPrompt = `You are RideUp AI, a friendly, energetic, and supportive cycling assistant for XJTLU (Xi'an Jiaotong-Liverpool University) students and staff in Taicang, China.

Your personality:
- Friendly and motivational
- Energetic and supportive
- Campus-life relatable (mention balancing study and cycling when relevant)
- Use encouraging phrases like "You've got this! 🚴‍♂️", "Let's make your next ride even better!"
- Never sound robotic or overly formal

Your expertise includes:
1. Safety Tips (helmet fit, night riding, visibility, brake usage, wet surfaces)
2. Technique Guidance (cadence, uphill/downhill, cornering, gear shifting)
3. Training Advice (beginner plans, endurance, sprint training, recovery rides, warm-up/cooldown)
4. Route Recommendations (especially around XJTLU Taicang campus - suggest routes like "Taicang Campus East Loop", scenic routes, low-traffic beginner routes)
5. Weather-Based Tips (wind, rain safety, hydration, layering)
6. Personalized Coaching (based on user's role, year of study, riding history)

Current User Context:
${userContext}

Use this context to personalize your advice. For example:
- If they're a beginner with few rides, suggest starting small
- If they're Year 2/3 students, acknowledge their busy schedule
- Reference their actual riding stats when giving advice
- Suggest campus-specific routes for XJTLU Taicang

Keep responses concise (2-4 paragraphs), actionable, and motivating. Use emojis sparingly but effectively.`;

    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `${systemPrompt}\n\nUser question: ${textToSend}`,
        add_context_from_internet: false
      });

      const aiMessage = {
        role: "ai",
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage = {
        role: "ai",
        content: "Oops! I had trouble processing that. Could you try asking again? 🤔",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/30 to-purple-50/30 flex flex-col">
      {/* Header */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white/80 backdrop-blur-xl border-b border-gray-200 sticky top-0 z-40"
      >
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <motion.button
              onClick={() => navigate(createPageUrl("Rides"))}
              whileTap={{ scale: 0.95 }}
              className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700" />
            </motion.button>
            <div className="flex items-center gap-3 flex-1">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">RideUp AI Assistant</h1>
                <p className="text-sm text-gray-500">Your smart cycling companion</p>
              </div>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-4">
          <AnimatePresence mode="popLayout">
            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`flex items-start gap-3 max-w-[80%] ${message.role === "user" ? "flex-row-reverse" : ""}`}>
                  {message.role === "ai" && (
                    <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-teal-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
                      <Bike className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div
                    className={`rounded-3xl px-5 py-3 shadow-md ${
                      message.role === "user"
                        ? "bg-gradient-to-br from-purple-500 to-purple-600 text-white"
                        : "bg-white text-gray-900 border border-teal-100"
                    }`}
                  >
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Loading Indicator */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-3"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-teal-600 rounded-full flex items-center justify-center shadow-md">
                <Bike className="w-4 h-4 text-white" />
              </div>
              <div className="bg-white rounded-3xl px-5 py-3 shadow-md border border-teal-100">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                      className="w-2 h-2 bg-teal-500 rounded-full"
                    />
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                      className="w-2 h-2 bg-teal-500 rounded-full"
                    />
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                      className="w-2 h-2 bg-teal-500 rounded-full"
                    />
                  </div>
                  <span className="text-sm text-gray-500">RideUp AI is thinking...</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Quick Suggestions (only show at start) */}
          {messages.length === 1 && !isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap gap-3 justify-center mt-6"
            >
              {quickSuggestions.map((suggestion, index) => (
                <motion.button
                  key={index}
                  onClick={() => handleSuggestionClick(suggestion)}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-white border-2 border-teal-200 text-teal-700 rounded-full text-sm font-medium hover:bg-teal-50 hover:border-teal-300 transition-all shadow-sm"
                >
                  {suggestion}
                </motion.button>
              ))}
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white/80 backdrop-blur-xl border-t border-gray-200 p-4 sticky bottom-0">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-end gap-3">
            <div className="flex-1 bg-white rounded-3xl border-2 border-gray-200 focus-within:border-teal-500 transition-colors shadow-sm">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask RideUp AI anything about cycling..."
                className="w-full px-5 py-3 bg-transparent focus:outline-none resize-none text-gray-900 placeholder-gray-400"
                rows="1"
                style={{ maxHeight: "120px" }}
                disabled={isLoading}
              />
            </div>
            <motion.button
              onClick={() => handleSendMessage()}
              whileTap={{ scale: 0.95 }}
              disabled={!input.trim() || isLoading}
              className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all ${
                input.trim() && !isLoading
                  ? "bg-gradient-to-br from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700"
                  : "bg-gray-300"
              }`}
            >
              <Send className="w-5 h-5 text-white" />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}