import axiosInstance from "./index";

// Request Category API
export const getCategory = async (payload = {}) => {
  const response = await axiosInstance.post("/category/getcategory", payload);
  return response.data;
};

// Request Dropdowns API
export const getDropdowns = async (payload = {}) => {
  const response = await axiosInstance.post("/dropdowns/getlookup", payload);
  return response.data;
};

// Get skills API
export const getSkills = async (payload = { status: 1 }) => {
  const response = await axiosInstance.post("/dropdowns/getskill", payload);
  return response.data;
};
