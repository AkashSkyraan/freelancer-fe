import axiosInstance from "./index";

// CREATE CLIENT PROFILE
export const createClientProfile = async (payload = {}) => {
  const response = await axiosInstance.post("/client/createprofile", payload);
  return response.data;
};

// POST PROJECT
export const postProject = async (payload = {}) => {
  const response = await axiosInstance.post("/project/createproject", payload);
  return response.data;
};
