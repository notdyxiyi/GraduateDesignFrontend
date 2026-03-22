import instance from "@/axios";

// 新建对话
export function newConversation(title) {
    return instance.post("/api/conversations/add", {title})
}



// 查询历史对话列表
export function findHistoryConversationPageList(current, pageSize) {
    return instance.get("/api/conversations/getAll", {current, pageSize})
}

// 获取对话想起
export function getConversation(uuid) {
    return instance.get(`/api/conversations/${uuid}`)
}


export function deleteChat(uuid) {
    return instance.get("/api/conversations/delete"+ uuid)
}

// 重命名对话
export function updateConversation(uuid, title) {
    return instance.put("/api/conversations/"+uuid,{
        title
    })
}

// 删除会话
export function delConversation(uuid){
    return instance.delete("/api/conversations/"+uuid)
}