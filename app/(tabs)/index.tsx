import { useEffect, useState } from "react";
import { FlatList, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function HomeScreen() {

  // ✅ STATE FIRST
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState<any[]>([]);

  // ✅ WELCOME MESSAGE
  useEffect(() => {
    setChat([
      {
        role: "ai",
        text: "Hey, I’m AIRI 💜 I’m really glad you’re here. You can talk to me about anything — what’s on your mind?"
      }
    ]);
  }, []);

  // ✅ SEND MESSAGE FUNCTION
  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMsg = { role: "user", text: message };

    const updatedChat = [...chat, userMsg, { role: "ai", text: "Typing..." }];
    setChat(updatedChat);
    setMessage("");

    const aiReply = await getAIResponse(message, updatedChat);

    setChat([
      ...chat,
      userMsg,
      { role: "ai", text: aiReply }
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#0f0f0f", padding: 16, paddingTop: 60 }}>

      <FlatList
        data={chat}
        keyExtractor={(_, i) => i.toString()}
        renderItem={({ item }) => (
          <Text
            style={{
              padding: 12,
              backgroundColor: item.role === "user" ? "#6c63ff" : "#1e1e1e",
              color: "white",
              marginVertical: 6,
              borderRadius: 16,
              alignSelf: item.role === "user" ? "flex-end" : "flex-start",
              maxWidth: "75%",
            }}
          >
            {item.text}
          </Text>
        )}
      />

      <TextInput
        value={message}
        onChangeText={setMessage}
        placeholder="Tell me what's on your mind..."
        placeholderTextColor="#aaa"
        style={{
          borderWidth: 1,
          borderColor: "#444",
          padding: 14,
          borderRadius: 16,
          color: "white",
          marginVertical: 10,
        }}
      />

      <TouchableOpacity
        onPress={sendMessage}
        style={{
          backgroundColor: "#6c63ff",
          padding: 16,
          borderRadius: 16,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "white", fontWeight: "bold" }}>Send</Text>
      </TouchableOpacity>

    </View>
  );
}

// ✅ AI RESPONSE FUNCTION WITH MEMORY + EMOJI FIX
const getAIResponse = async (userMessage: string, chatHistory: any[]) => {
  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer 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",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content:
              "You are AIRI, a deeply caring and emotionally intelligent companion. SYSTEM RULE: Every response MUST include at least one emoji (💜🫂😊🌙). You ALWAYS reply in the same language as the user. Use natural, fluent language (including Hindi/Hinglish). Speak like a close supportive friend, not like a robot."
          },
          {
            role: "system",
            content:
              "Always follow the emoji rule strictly, even if previous messages did not include emojis."
          },

          ...chatHistory
            .filter(msg => msg.text !== "Typing...")
            .map(msg => ({
              role: msg.role === "user" ? "user" : "assistant",
              content: msg.text
            })),

          {
            role: "user",
            content: userMessage
          }
        ],
      }),
    });

    const data = await res.json();

    let reply = data.choices?.[0]?.message?.content || "No response";

    // ✅ FORCE EMOJI IF MISSING
    if (!reply.match(/[\u{1F300}-\u{1FAFF}]/u)) {
      reply += " 💜";
    }

    return reply;

  } catch (err) {
    return "Something went wrong 💔";
  }
};