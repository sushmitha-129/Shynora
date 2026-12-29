const CLOUD_NAME = "gp4mdte6";
const UPLOAD_PRESET = "shynora_products";

export const uploadImage = async (image) => {

  const formData = new FormData();

  formData.append("file", image);

  formData.append(
    "upload_preset",
    UPLOAD_PRESET
  );

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await response.json();

  return data.secure_url;
};