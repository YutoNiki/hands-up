export interface Room {
  id: number;
  name: string;
  slug: string;
  createdAt: string;
  questionCount?: number;
}

export interface Question {
  id: number;
  roomId: number;
  content: string;
  likes: number;
  isArchived: boolean;
  createdAt: string;
}
