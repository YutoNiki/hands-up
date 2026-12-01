export interface RoomRow {
  id: number;
  name: string;
  slug: string;
  created_at: string;
}

export interface QuestionRow {
  id: number;
  room_id: number;
  content: string;
  likes: number;
  is_archived: number;
  created_at: string;
}

export interface QuestionDto {
  id: number;
  roomId: number;
  content: string;
  likes: number;
  isArchived: boolean;
  createdAt: string;
}

export function toQuestionDto(row: QuestionRow): QuestionDto {
  return {
    id: row.id,
    roomId: row.room_id,
    content: row.content,
    likes: row.likes,
    isArchived: row.is_archived === 1,
    createdAt: row.created_at,
  };
}
