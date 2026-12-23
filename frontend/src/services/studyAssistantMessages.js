/**
 * Maps Study Assistant API payloads into the notebook chat message shape.
 * History records only store question and answer, so both live replies and
 * saved history render from the answer text.
 */

export function formatChatTimestamp(value) {
  const date = value instanceof Date ? value : new Date(value || Date.now());
  if (Number.isNaN(date.getTime())) {
    return "Just now";
  }
  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function answerToContentBlocks(answer) {
  const text = String(answer || "").replace(/\r\n/g, "\n").trim();
  if (!text) {
    return ["The Study Assistant returned an empty reply."];
  }

  return text
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
      const prose = [];
      const bullets = [];
      lines.forEach((line) => {
        if (/^[-*•]\s+/.test(line)) {
          bullets.push(line.replace(/^[-*•]\s+/, ""));
        } else {
          prose.push(line);
        }
      });
      if (bullets.length > 0) {
        const list = bullets.map((item) => `• ${item}`).join("\n");
        return prose.length > 0 ? `${prose.join(" ")}\n${list}` : list;
      }
      return prose.join("\n");
    })
    .filter(Boolean);
}

export function assistantMessageFromResponse(data) {
  const blocks = answerToContentBlocks(data?.answer);
  const note = typeof data?.integration_note === "string" ? data.integration_note.trim() : "";
  if (note && !String(data?.answer || "").includes(note)) {
    blocks.push(note);
  }

  return {
    id: `msg-a-${data.chat_id}`,
    role: "assistant",
    source: "study-assistant",
    chatId: data.chat_id,
    timestamp: formatChatTimestamp(data?.created_at),
    content: blocks,
    resources: [],
    isPlaceholder: Boolean(data?.is_placeholder),
  };
}

export function historyItemsToMessages(items) {
  const ordered = [...(items || [])].sort((a, b) => {
    const aTime = new Date(a.created_at).getTime();
    const bTime = new Date(b.created_at).getTime();
    if (aTime !== bTime) return aTime - bTime;
    return (a.id || 0) - (b.id || 0);
  });

  const messages = [];
  ordered.forEach((item) => {
    const timestamp = formatChatTimestamp(item.created_at);
    messages.push({
      id: `msg-u-${item.id}`,
      role: "user",
      text: item.question,
      mode: "auto",
      timestamp,
      chatId: item.id,
    });
    messages.push(
      assistantMessageFromResponse({
        chat_id: item.id,
        answer: item.answer,
        created_at: item.created_at,
      })
    );
  });
  return messages;
}

export function friendlyStudyError(err) {
  if (!err || err.name === "TypeError") {
    return "Could not reach the Study Assistant. Make sure the backend is running.";
  }
  if (err.status === 401) {
    return "Your session expired. Please sign in again.";
  }
  if (err.status === 422) {
    return err.message || "Please check your question and try again.";
  }
  if (err.status === 502 || err.status === 503) {
    return "The Study Assistant is unavailable right now. Please try again in a moment.";
  }
  return err.message || "The Study Assistant could not answer just now. Please try again.";
}
