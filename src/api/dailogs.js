import instance from "@/axios";

// 查询对话（获取历史聊天记录）
export function findConversationMessages(conversationUUID, userId, current = 1, pageSize = 20) {
    return instance.post("/dialog/conversation/messages", {
        conversationUUID,
        userId,
        current,
        pageSize
    })
}

// 用户发送消息（使用 GET 方式，带 query 参数）
export function sendMessage(message, conversationUUID, n_results = 3, alpha = 0.7) {
    const params = new URLSearchParams({
        message: message,
        n_results: n_results.toString(),
        alpha: alpha.toString()
    });
    return instance.get("/dialog/query", { params })
}

// 给消息点赞/不喜欢之类的
export function likeMessage(messageId,action) {
    return instance.post("/dialog/like", {
        messageId: messageId,
        like: action
    })
}

// 更新消息
export function updateMessage(messageId, content,like){
    return instance.post("/dialog/update",{
        messageId: messageId,
        content: content,
        // 0 是点赞， 1 是不喜欢， 2 是正常
        like: like
    })
}
// 删除消息
export function deleteMessage(ids) {
    return instance.post("/dialog/delete", {
        messageIds: ids
    })
}

// 暂停消息
export function pauseMessage(messageId) {
    return instance.post("/dialog/stop", {
        messageId: messageId
    })
}