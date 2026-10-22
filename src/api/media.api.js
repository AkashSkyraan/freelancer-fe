import axiosInstance from ".";

// Uploaad Media API
export const uploadImage = async (payload) => {
  const response = await axiosInstance.post("/media/upload-image", payload, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};
