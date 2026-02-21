/** Дані поста для генерації експортного документа (PDF, CSV тощо) */
export interface PostExportData {
  title: string;
  content: string;
  authorName: string;
  createdAt: Date;
}
