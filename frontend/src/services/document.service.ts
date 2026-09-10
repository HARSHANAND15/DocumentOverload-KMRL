import api from "./api";
import { DocItem } from "../types";

export const getDocuments = async (search?: string, category?: string): Promise<DocItem[]> => {
  const { data } = await api.get("/documents", { params: { search, category } });
  return data.data;
};

export const getDocumentById = async (id: string): Promise<DocItem> => {
  const { data } = await api.get(`/documents/${id}`);
  return data.data;
};

export const uploadDocument = async (
  file: File,
  title: string,
  tags: string
): Promise<DocItem> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("title", title);
  formData.append("tags", tags);

  const { data } = await api.post("/documents", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
};

export const deleteDocument = async (id: string): Promise<void> => {
  await api.delete(`/documents/${id}`);
};
