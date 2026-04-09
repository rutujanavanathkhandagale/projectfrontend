import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getChatMessages,
  sendChatMessage,
  markMessageSeen
} from "../services/api";
import * as signalR from "@microsoft/signalr";

function ChatSection() {
  const { id } = useParams(); // customerId from route
  const customerId = id;

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  // Fetch existing messages
  const fetchMessages = async () => {
    try {
      const res = await getChatMessages(customerId);
      setMessages(res.data || []);
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  // Setup SignalR connection
  useEffect(() => {
    if (!customerId) return;

    fetchMessages();

    const connection = new signalR.HubConnectionBuilder()
      .withUrl("https://localhost:7181/chatHub")
      .withAutomaticReconnect()
      .build();

    connection.start()
      .then(() => console.log("Connected to SignalR hub"))
      .catch(err => console.error("SignalR connection failed:", err));

    connection.on("ReceiveMessage", (role, text) => {
      const newMsg = {
        messageId: Date.now(),
        senderRole: role,
        messageText: text,
        timestamp: new Date().toISOString(),
        seen: false
      };
      setMessages(prev => [...prev, newMsg]);
    });

    return () => {
      connection.stop();
    };
  }, [customerId]);

  // Send message
  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await sendChatMessage({
        customerId,
        senderRole: "Customer",
        messageText: newMessage,
        files: []
      });
      setNewMessage("");
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  // Mark message as seen
  const handleSeen = async (messageId) => {
    try {
      await markMessageSeen(messageId);
      setMessages(prev =>
        prev.map(msg =>
          msg.messageId === messageId ? { ...msg, seen: true } : msg
        )
      );
    } catch (err) {
      console.error("Error marking message as seen:", err);
    }
  };

  return (
    <div style={styles.card}>
      <h2 style={styles.header}>💬 Chat & Notifications</h2>
      <div style={styles.chatBox}>
        {messages.map((msg) => (
          <div
            key={msg.messageId}
            style={{
              ...styles.message,
              alignSelf: msg.senderRole === "Customer" ? "flex-end" : "flex-start",
              backgroundColor: msg.senderRole === "Customer" ? "#eafaf1" : "#f9f9f9"
            }}
          >
            <b>{msg.senderRole}:</b> {msg.messageText}
            <br />
            <small style={styles.timestamp}>
              {new Date(msg.timestamp).toLocaleString()}
            </small>
            {!msg.seen && msg.senderRole !== "Customer" && (
              <button
                style={styles.button}
                onClick={() => handleSeen(msg.messageId)}
              >
                Mark as Read
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Input box */}
      <form onSubmit={handleSend} style={styles.form}>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..."
          style={styles.input}
        />
        <button type="submit" style={styles.sendButton}>Send</button>
      </form>
    </div>
  );
}

const styles = {
  card: {
    padding: "20px",
    maxWidth: "800px",
    margin: "20px auto",
    backgroundColor: "#fff",
    borderRadius: "10px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    display: "flex",
    flexDirection: "column"
  },
  header: { marginBottom: "10px", fontSize: "24px", color: "#2c3e50" },
  chatBox: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    marginBottom: "20px",
    maxHeight: "400px",
    overflowY: "auto"
  },
  message: {
    padding: "10px",
    borderRadius: "6px",
    maxWidth: "70%"
  },
  timestamp: { color: "#888", fontSize: "12px" },
  button: {
    marginTop: "5px",
    padding: "5px 10px",
    backgroundColor: "#2980b9",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer"
  },
  form: { display: "flex" },
  input: {
    flex: 1,
    padding: "10px",
    border: "1px solid #ccc",
    borderRadius: "4px"
  },
  sendButton: {
    marginLeft: "10px",
    padding: "10px 20px",
    backgroundColor: "#27ae60",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer"
  }
};

export default ChatSection;
