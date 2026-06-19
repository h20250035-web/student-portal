export const getUploadUrl = (uploadPath) => {
  if (!uploadPath) return "";
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  // uploadPath is stored like `/uploads/filename.ext`
  return apiBase.replace(/\/api\/?$/, "") + uploadPath;
};
