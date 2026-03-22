import axios from "@/axios";


// 获取知识库列表
export async function getDocumentsList(data) {
    return axios.post("/admin/documents/list", data)
}
// 修改用户状态
export async function updateDocumentsStatus(data) {
    return axios.post("/admin/documents/status", data)
}
