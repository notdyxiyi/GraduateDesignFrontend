import axios from "@/axios";

// 登录接口
export function login(username, password) {
    return axios.post("/admin/login", {username, password})
}

// 获取登录用户信息
export function getUserInfo() {
    return axios.post("/admin/user/info")
}

// 修改用户密码
export function updateAdminPassword(data) {
    return axios.post("/admin/password/update", data)
}

// 获取用户列表
export async function getUserList(data) {
    return axios.post("/admin/users/list", data)
}
// 修改用户状态
export async function updateUserStatus(data) {
    return axios.post("/admin/users/status", data)
}
