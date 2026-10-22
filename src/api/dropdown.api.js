import axiosInstance from "./index";

// Request OTP API
export const getCategory = async (payload = {}) => {
  const response = await axiosInstance.post("/category/getcategory", payload);
  return response.data;
};
