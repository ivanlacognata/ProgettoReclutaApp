import { api } from "./client";

/*
  POST /api/auth/login
*/
export async function loginApi(username, password) {
  const response = await api.post("/auth/login", {
    username,
    password,
  });

  return response.data;
}


export async function verifyOtpApi(temp_token, otp_code) {
  console.log("VERIFY OTP", otp_code);

  const response = await api.post("/auth/verify-otp", {
    temp_token,
    otp_code,
  });

  console.log("VERIFY OTP RESPONSE", response.data);
  return response.data;
}
