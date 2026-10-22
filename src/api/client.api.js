import axiosInstance from "./index";

// Request OTP API
export const createClientProfile = async (payload = {}) => {
  const response = await axiosInstance.post("/client/createprofile", payload);
  return response.data;
};
